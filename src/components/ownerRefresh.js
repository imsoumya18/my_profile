// Owner-only refresh. Visiting the site once with ?refresh=<REFRESH_TOKEN>
// stores the token in this browser (and strips it from the address bar);
// only then does the Open Source section show a refresh button. The button
// calls /.netlify/functions/refresh and reloads the page with the browser
// cache bypassed, so every live number is re-read.

const KEY = 'owner-refresh-token'
const FRESH = 'live-data-bypass-cache'

export function captureOwnerToken() {
  const url = new URL(window.location.href)
  const t = url.searchParams.get('refresh')
  if (!t) return
  localStorage.setItem(KEY, t)
  url.searchParams.delete('refresh')
  window.history.replaceState(null, '', url.pathname + url.search + url.hash)
}

export const ownerToken = () => localStorage.getItem(KEY)
export const forgetOwnerToken = () => localStorage.removeItem(KEY)

// Live-data fetch: bypasses the browser cache on the first load after a refresh.
export function liveFetch(path) {
  const bypass = sessionStorage.getItem(FRESH) === '1'
  return bypass
    ? fetch(`${path}?t=${Date.now()}`, { cache: 'no-store' })
    : fetch(path)
}
export const markFreshReload = () => sessionStorage.setItem(FRESH, '1')
export const clearFreshFlag = () => sessionStorage.removeItem(FRESH)
