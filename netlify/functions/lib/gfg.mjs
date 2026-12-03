// GeeksforGeeks solved counts. GfG has no official public API; these are the
// endpoints its own profile page uses. Server-side only (no CORS).

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'

export async function fetchGfG(handle) {
  const res = await fetch(`https://authapi.geeksforgeeks.org/api-get/user-profile-info/?handle=${encodeURIComponent(handle)}`, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`GfG profile ${res.status}`)
  const data = (await res.json())?.data
  if (!data || !Number.isFinite(data.total_problems_solved)) throw new Error('GfG: unexpected profile response')
  const out = { solved: data.total_problems_solved, score: data.score, instituteRank: data.institute_rank }

  // Difficulty split is a bonus: a failure here keeps the total.
  try {
    const sub = await fetch('https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/', {
      method: 'POST',
      headers: { 'User-Agent': UA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle, requestType: '', year: '', month: '' }),
    })
    const result = sub.ok ? (await sub.json())?.result : null
    if (result) out.byDifficulty = Object.fromEntries(Object.entries(result).map(([k, v]) => [k.toLowerCase(), Object.keys(v).length]))
  } catch { /* keep total only */ }
  return out
}
