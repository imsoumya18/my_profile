// Fetches every merged or open pull request a user has made to repositories
// they don't own, with size and the base repo's star count. Plain fetch, so
// it runs the same in the Netlify function and in a local node script.
// A GITHUB_TOKEN (any token, no scopes needed) lifts GitHub's anonymous
// limit of 60 requests/hour, which shared serverless IPs can exhaust.

const API = 'https://api.github.com'

function headers(token) {
  const h = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-oss-sync' }
  if (token) h.Authorization = `Bearer ${token}`
  return h
}

async function get(url, token) {
  const res = await fetch(url, { headers: headers(token) })
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${url}`)
  return res.json()
}

async function search(user, qualifier, token) {
  const q = encodeURIComponent(`is:pr author:${user} ${qualifier} -user:${user}`)
  const data = await get(`${API}/search/issues?q=${q}&per_page=100&sort=updated`, token)
  return data.items || []
}

export async function fetchPullRequests(user, token) {
  // Two searches skip closed-without-merge PRs entirely.
  const items = [...await search(user, 'is:merged', token), ...await search(user, 'is:open', token)]
  const prs = await Promise.all(items.map(async (it) => {
    const p = await get(it.pull_request.url, token)
    return {
      repo: p.base.repo.full_name, number: p.number, title: p.title, url: p.html_url,
      state: p.merged_at ? 'merged' : p.state, draft: p.draft,
      createdAt: p.created_at, mergedAt: p.merged_at,
      additions: p.additions, deletions: p.deletions, files: p.changed_files,
      stars: p.base.repo.stargazers_count, repoUrl: p.base.repo.html_url, lang: p.base.repo.language,
    }
  }))
  return prs.filter((p) => p.state === 'merged' || p.state === 'open')
}
