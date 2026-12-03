// Solved-problem counts from LeetCode's public GraphQL endpoint. It blocks
// cross-origin browser requests, so this runs server-side only.

const QUERY = `query($u: String!) {
  matchedUser(username: $u) { submitStatsGlobal { acSubmissionNum { difficulty count } } }
}`

export async function fetchLeetCode(username) {
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com', 'User-Agent': 'Mozilla/5.0 (portfolio-sync)' },
    body: JSON.stringify({ query: QUERY, variables: { u: username } }),
  })
  if (!res.ok) throw new Error(`LeetCode ${res.status}`)
  const rows = (await res.json())?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum
  if (!Array.isArray(rows)) throw new Error('LeetCode: unexpected response')
  const by = Object.fromEntries(rows.map((r) => [r.difficulty.toLowerCase(), r.count]))
  return { solved: by.all, easy: by.easy, medium: by.medium, hard: by.hard }
}
