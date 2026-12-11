import { useEffect, useState } from 'react'
import snapshot from '../data/stats-snapshot.json'
import { liveFetch } from './ownerRefresh'

// Live stats served by the site's own Netlify functions (each refreshes from
// its source at most every 12h). If the function is unavailable (plain
// `vite dev`, an outage), the snapshot bundled at build time is used, so the
// numbers are never older than the last deploy. One request per endpoint
// per page load.
const cache = {}
function load(name) {
  if (!cache[name]) {
    cache[name] = liveFetch(`/.netlify/functions/${name}`)
      .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : null))
      .then((d) => (d && Number.isFinite(d.solved) ? d : null))
      .catch(() => null)
      .then((d) => d || snapshot[name] || null)
  }
  return cache[name]
}

export function useLiveStat(name) {
  const [data, setData] = useState(null)
  useEffect(() => {
    let live = true
    load(name).then((d) => live && setData(d))
    return () => { live = false }
  }, [name])
  return data
}
