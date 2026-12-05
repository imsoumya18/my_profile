import { useEffect, useState } from 'react'

// Live stats served by the site's own Netlify functions (each refreshes from
// its source at most every 12h). Returns null while loading or when the
// function is unavailable (e.g. plain `vite dev`) — callers then keep the
// value in profile.json. One request per endpoint per page load.
const cache = {}
function load(name) {
  if (!cache[name]) {
    cache[name] = fetch(`/.netlify/functions/${name}`)
      .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : null))
      .then((d) => (d && Number.isFinite(d.solved) ? d : null))
      .catch(() => null)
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
