import { getStore } from '@netlify/blobs'
import { timingSafeEqual } from 'node:crypto'
import { json } from './lib/http.mjs'
import { fetchPullRequests } from './lib/github.mjs'
import { fetchLeetCode } from './lib/leetcode.mjs'
import { fetchGfG } from './lib/gfg.mjs'

// GET /.netlify/functions/refresh?token=<REFRESH_TOKEN>
// Forces a fresh fetch of the live data (open-source PRs, LeetCode, GfG)
// instead of waiting for the 12-hour cache to expire, and stores the
// results where oss / leetcode / gfg read them. A source that fails keeps
// its last good value. Disabled unless REFRESH_TOKEN is set in Netlify.

const sources = {
  oss: { store: 'portfolio-oss', key: 'prs.json', fetch: async () => ({ prs: await fetchPullRequests('imsoumya18', process.env.GITHUB_TOKEN) }) },
  leetcode: { store: 'portfolio-live', key: 'leetcode.json', fetch: () => fetchLeetCode('imsoumya18') },
  gfg: { store: 'portfolio-live', key: 'gfg.json', fetch: () => fetchGfG('imsoumya18') },
}

function tokenOk(given) {
  const want = process.env.REFRESH_TOKEN
  if (!want || !given) return false
  const a = Buffer.from(given), b = Buffer.from(want)
  return a.length === b.length && timingSafeEqual(a, b)
}

const noStore = { 'Cache-Control': 'no-store' }

export default async (request) => {
  if (request.method !== 'GET') return json({ error: 'Method not allowed' }, { status: 405, headers: noStore })
  if (!process.env.REFRESH_TOKEN) return json({ error: 'Refresh is disabled: set REFRESH_TOKEN in Netlify' }, { status: 503, headers: noStore })
  if (!tokenOk(new URL(request.url).searchParams.get('token'))) return json({ error: 'Forbidden' }, { status: 403, headers: noStore })

  const results = {}
  await Promise.all(Object.entries(sources).map(async ([name, s]) => {
    try {
      const fresh = { fetchedAt: Date.now(), ...(await s.fetch()) }
      await getStore(s.store).setJSON(s.key, fresh)
      results[name] = name === 'oss'
        ? { ok: true, ...fresh.prs.reduce((c, p) => ({ ...c, [p.state]: (c[p.state] || 0) + 1 }), {}) }
        : { ok: true, solved: fresh.solved }
    } catch (err) {
      results[name] = { ok: false, error: err.message, kept: 'last good value' }
    }
  }))
  return json({ refreshedAt: new Date().toISOString(), results }, { headers: noStore })
}
