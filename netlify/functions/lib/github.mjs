// Fetches a user's contributions to repositories they don't own:
//   - merged pull requests          (state 'merged')
//   - open pull requests            (state 'open')
//   - co-authored commits: maintainers squash or re-land the change as
//     their own commit and credit the user with a "Co-authored-by:" trailer
//     (state 'committed', coauthored: true). Found by GitHub commit search,
//     which covers repositories' default branches.
//   - "landed commits": PRs the maintainers closed without merging but whose
//     change still landed on the default branch as a commit authored by the
//     user, often under the maintainer's own PR number (state 'committed').
//     These are found by matching the closed PR's title (or number) against
//     the user's commits in that repo from around the time the PR was opened.
// Plain fetch, so it runs the same in the Netlify function and in a local
// node script. A GITHUB_TOKEN (any token, no scopes needed) lifts GitHub's
// anonymous limit of 60 requests/hour, which shared serverless IPs can hit.

const API = 'https://api.github.com'

function headers(token) {
  const h = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-oss-sync' }
  if (token) h.Authorization = `Bearer ${token}`
  return h
}

// Retries briefly on rate limiting (403/429) and server errors, so one
// throttled request doesn't silently drop items from the result.
async function get(url, token, tries = 3) {
  for (let i = 0; ; i++) {
    const res = await fetch(url, { headers: headers(token) })
    if (res.ok) return res.json()
    const retryable = res.status === 403 || res.status === 429 || res.status >= 500
    if (!retryable || i >= tries - 1) throw new Error(`GitHub ${res.status} for ${url}`)
    const wait = Number(res.headers.get('retry-after')) * 1000 || 1500 * (i + 1)
    await new Promise((r) => setTimeout(r, Math.min(wait, 5000)))
  }
}

async function search(user, qualifier, token) {
  const q = encodeURIComponent(`is:pr author:${user} ${qualifier} -user:${user}`)
  const data = await get(`${API}/search/issues?q=${q}&per_page=100&sort=updated`, token)
  return data.items || []
}

const repoInfo = (p) => ({ stars: p.base.repo.stargazers_count, repoUrl: p.base.repo.html_url, lang: p.base.repo.language })

// "fix(x): do thing (#123)" -> "fix(x): do thing", lower-cased, spaces collapsed.
const norm = (s) => s.split('\n')[0].replace(/\s*\(#\d+\)\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase()

async function landedCommits(user, closedPRs, mergedPRs, token) {
  const byRepo = {}
  closedPRs.forEach((p) => (byRepo[p.base.repo.full_name] ||= []).push(p))
  const out = []
  for (const [repo, prs] of Object.entries(byRepo)) {
    // Cherry-picks keep the original author date, which is usually a little
    // before the PR was opened, so look back a month from each PR.
    const MONTH = 30 * 864e5
    const since = new Date(Date.parse(prs.map((p) => p.created_at).sort()[0]) - MONTH).toISOString()
    let commits
    try {
      commits = await get(`${API}/repos/${repo}/commits?author=${user}&since=${since}&per_page=100`, token)
    } catch { continue } // empty or archived repos answer 409; skip them
    // Commits that already belong to a merged PR of ours are not new work.
    const mergedNums = new Set(mergedPRs.filter((m) => m.repo === repo).map((m) => m.number))
    const used = new Set()
    for (const p of prs) {
      const want = norm(p.title)
      const c = commits.find((c) => {
        if (used.has(c.sha) || Date.parse(c.commit.author.date) < Date.parse(p.created_at) - MONTH) return false
        const msg = c.commit.message
        const refs = [...msg.matchAll(/#(\d+)/g)].map((m) => Number(m[1]))
        if (refs.some((n) => mergedNums.has(n))) return false
        return norm(msg) === want || refs.includes(p.number)
      })
      if (!c) continue
      used.add(c.sha)
      const d = await get(c.url, token) // per-commit stats and file list
      out.push({
        repo, number: p.number, sha: c.sha, title: c.commit.message.split('\n')[0].replace(/\s*\(#\d+\)\s*$/, ''),
        url: c.html_url, prUrl: p.html_url, state: 'committed', draft: false,
        createdAt: p.created_at, mergedAt: c.commit.committer?.date || c.commit.author.date,
        additions: d.stats?.additions ?? 0, deletions: d.stats?.deletions ?? 0, files: d.files?.length ?? 0,
        ...repoInfo(p),
      })
    }
  }
  return out
}

async function coauthoredCommits(user, names, token, skipShas) {
  const seen = new Set(skipShas)
  const out = []
  const repoCache = {}
  for (const name of names) {
    const q = encodeURIComponent(`"Co-authored-by: ${name}"`)
    let items = []
    try {
      items = (await get(`${API}/search/commits?q=${q}&per_page=100&sort=committer-date`, token)).items || []
    } catch { continue }
    for (const it of items) {
      const repo = it.repository.full_name
      if (seen.has(it.sha) || repo.split('/')[0].toLowerCase() === user.toLowerCase()) continue
      if (it.author?.login?.toLowerCase() === user.toLowerCase()) continue // authored: counted elsewhere
      seen.add(it.sha)
      const [d, r] = await Promise.all([
        get(it.url, token),
        repoCache[repo] ||= get(`${API}/repos/${repo}`, token),
      ])
      const msg = it.commit.message
      const prRef = msg.split('\n')[0].match(/\(#(\d+)\)\s*$/)
      out.push({
        repo, number: prRef ? Number(prRef[1]) : null, sha: it.sha,
        title: msg.split('\n')[0].replace(/\s*\(#\d+\)\s*$/, ''),
        url: it.html_url, state: 'committed', coauthored: true, draft: false,
        createdAt: it.commit.author.date, mergedAt: it.commit.committer?.date || it.commit.author.date,
        additions: d.stats?.additions ?? 0, deletions: d.stats?.deletions ?? 0, files: d.files?.length ?? 0,
        stars: r.stargazers_count, repoUrl: r.html_url, lang: r.language,
      })
    }
  }
  return out
}

// Names the user may appear under in Co-authored-by trailers.
const COAUTHOR_NAMES = (user) => [user, 'Soumyadeep Biswas']

export async function fetchPullRequests(user, token) {
  const [mergedItems, openItems, closedItems] = await Promise.all([
    search(user, 'is:merged', token), search(user, 'is:open', token), search(user, 'is:closed is:unmerged', token),
  ])
  const details = (items) => Promise.all(items.map((it) => get(it.pull_request.url, token)))
  const [mergedRaw, openRaw, closedRaw] = await Promise.all([details(mergedItems), details(openItems), details(closedItems)])

  const prs = [...mergedRaw, ...openRaw]
    .map((p) => ({
      repo: p.base.repo.full_name, number: p.number, title: p.title, url: p.html_url,
      state: p.merged_at ? 'merged' : p.state, draft: p.draft,
      createdAt: p.created_at, mergedAt: p.merged_at,
      additions: p.additions, deletions: p.deletions, files: p.changed_files,
      ...repoInfo(p),
    }))
    .filter((p) => p.state === 'merged' || p.state === 'open')

  const closed = closedRaw.filter((p) => !p.merged_at)
  const landed = await landedCommits(user, closed, prs.filter((p) => p.state === 'merged'), token)
  const coauthored = await coauthoredCommits(user, COAUTHOR_NAMES(user), token, landed.map((l) => l.sha))
  return [...prs, ...landed, ...coauthored]
}
