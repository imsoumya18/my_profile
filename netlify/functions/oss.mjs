import { getStore } from '@netlify/blobs'
import { json } from './lib/auth.mjs'
import { fetchPullRequests } from './lib/github.mjs'
import snapshot from '../../src/data/oss-snapshot.json'

// GET /.netlify/functions/oss — the open-source section's data.
// Checks GitHub at most once every 12 hours and keeps the result in Blobs,
// so every visitor gets one cheap request to this site and GitHub sees two
// searches plus one call per PR twice a day. If GitHub fails (rate limit,
// outage), the last good result is served, and failing that the snapshot
// bundled at build time.

const STORE_NAME = 'portfolio-oss'
const KEY = 'prs.json'
const TTL_MS = 12 * 60 * 60 * 1000
const GH_USER = 'imsoumya18'

export default async (request) => {
  if (request.method !== 'GET') return json({ error: 'Method not allowed' }, { status: 405 })

  const store = getStore(STORE_NAME)
  const cached = await store.get(KEY, { type: 'json' })
  const browserCache = { 'Cache-Control': 'public, max-age=900' }

  if (cached && Date.now() - cached.fetchedAt < TTL_MS) {
    return json({ ...cached, source: 'cache' }, { headers: browserCache })
  }

  try {
    const prs = await fetchPullRequests(GH_USER, process.env.GITHUB_TOKEN)
    const fresh = { fetchedAt: Date.now(), prs }
    await store.setJSON(KEY, fresh)
    return json({ ...fresh, source: 'github' }, { headers: browserCache })
  } catch (err) {
    console.error('OSS refresh failed —', err.message)
    const fallback = cached || { fetchedAt: Date.parse(snapshot.fetchedAt), prs: snapshot.prs }
    return json({ ...fallback, source: cached ? 'stale' : 'snapshot' })
  }
}
