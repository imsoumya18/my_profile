import { getStore } from '@netlify/blobs'
import { json } from './lib/http.mjs'
import { fetchGfG } from './lib/gfg.mjs'

// GET /.netlify/functions/gfg — GeeksforGeeks solved counts, refreshed at
// most every 12 hours and cached in Blobs. On failure it serves the last good
// value; with none, it returns 502 and the page keeps the value in profile.json.

const STORE_NAME = 'portfolio-live'
const KEY = 'gfg.json'
const TTL_MS = 12 * 60 * 60 * 1000
const HANDLE = 'imsoumya18'

export default async (request) => {
  if (request.method !== 'GET') return json({ error: 'Method not allowed' }, { status: 405 })
  const store = getStore(STORE_NAME)
  const cached = await store.get(KEY, { type: 'json' })
  const browserCache = { 'Cache-Control': 'public, max-age=900' }

  if (cached && Date.now() - cached.fetchedAt < TTL_MS) return json({ ...cached, source: 'cache' }, { headers: browserCache })
  try {
    const fresh = { fetchedAt: Date.now(), ...(await fetchGfG(HANDLE)) }
    await store.setJSON(KEY, fresh)
    return json({ ...fresh, source: 'gfg' }, { headers: browserCache })
  } catch (err) {
    console.error('GfG refresh failed —', err.message)
    if (cached) return json({ ...cached, source: 'stale' })
    return json({ error: 'unavailable' }, { status: 502 })
  }
}
