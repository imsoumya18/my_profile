import { useEffect, useMemo, useState } from 'react'
import { R, Count } from './zsh/kit'
import snapshot from '../data/oss-snapshot.json'
import { liveFetch, ownerToken, forgetOwnerToken, markFreshReload, clearFreshFlag } from './ownerRefresh'

// Merged and open pull requests to other people's repositories. The data
// comes from the site's own /.netlify/functions/oss, which checks GitHub at
// most every 12 hours and caches the result server-side, so the list and
// counts update themselves. Each PR is weighted by the size of the project
// it landed in (repo stars) and the size of the change (+/- lines, files).
// If the function is unreachable (e.g. plain `vite dev`), the snapshot
// bundled at build time is used.

const LANG_COLORS = { Python: '#3572A5', TypeScript: '#3178c6', JavaScript: '#f1e05a', 'C++': '#f34b7d' }

// One request per page load, shared by every component that needs it.
let prsPromise = null
function loadPRs() {
  if (!prsPromise) {
    prsPromise = liveFetch('/.netlify/functions/oss')
      .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : Promise.reject()))
      .then((d) => (Array.isArray(d.prs) ? d.prs : Promise.reject()))
      .catch(() => snapshot.prs)
  }
  return prsPromise
}

// Shared hook: the PR list (null while loading).
export function usePRs() {
  const [prs, setPrs] = useState(null)
  useEffect(() => {
    let live = true
    loadPRs().then((list) => live && setPrs(list))
    return () => { live = false }
  }, [])
  return prs
}

const k = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : `${n}`)
const date = (s) => new Date(s).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })

// GitHub's own glyphs: purple merge for merged, green pull-request for
// open — the open one pulses like a live indicator.
function StateIcon({ state, draft, pr, coauthored }) {
  if (state === 'committed') {
    return (
      <span className="oss-icon committed" title={coauthored
        ? `Co-authored commit: the maintainers landed it as their own${pr ? ` (#${pr})` : ''} with me credited as co-author`
        : `Landed as a commit authored by me (PR #${pr} was closed and the commit taken)`}>
        <svg viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M11.93 8.5a4.002 4.002 0 0 1-7.86 0H.75a.75.75 0 0 1 0-1.5h3.32a4.002 4.002 0 0 1 7.86 0h3.32a.75.75 0 0 1 0 1.5Zm-1.43-.75a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z" /></svg>
      </span>
    )
  }
  if (state === 'merged') {
    return (
      <span className="oss-icon merged" title="Merged">
        <svg viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z" /></svg>
      </span>
    )
  }
  return (
    <span className={`oss-icon open ${draft ? 'draft' : ''}`} title={draft ? 'Draft' : 'Open — in review'}>
      <svg viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z" /></svg>
    </span>
  )
}

// GitHub-style diffstat: five blocks split by the share of additions.
function DiffStat({ add, del }) {
  const total = add + del || 1
  const green = Math.round((add / total) * 5)
  return (
    <span className="oss-diff z-mono">
      <b>+{add}</b> <i>−{del}</i>
      <span className="oss-blocks">{Array.from({ length: 5 }).map((_, i) => <em key={i} className={i < green ? 'a' : 'd'} />)}</span>
    </span>
  )
}

// Shown only in the owner's browser (see ownerRefresh.js).
function OwnerRefresh() {
  const [token] = useState(ownerToken)
  const [state, setState] = useState('idle') // idle | busy | error
  useEffect(() => { clearFreshFlag() }, [])
  if (!token) return null
  const run = async () => {
    setState('busy')
    try {
      const r = await fetch(`/.netlify/functions/refresh?token=${encodeURIComponent(token)}`, { cache: 'no-store' })
      if (r.status === 403) { forgetOwnerToken(); setState('error'); return }
      if (!r.ok) throw new Error(String(r.status))
      markFreshReload()
      window.location.reload()
    } catch { setState('error') }
  }
  return (
    <div className="oss-owner z-mono">
      <button onClick={run} disabled={state === 'busy'}>{state === 'busy' ? '↻ refreshing…' : '↻ refresh data'}</button>
      {state === 'error' && <span className="oss-owner-err">refresh failed — token wrong or a source is down</span>}
    </div>
  )
}

export default function OpenSource() {
  const prs = usePRs()

  const repos = useMemo(() => {
    if (!prs) return []
    const by = {}
    prs.forEach((p) => {
      const r = (by[p.repo] ||= { name: p.repo, url: p.repoUrl, stars: p.stars, lang: p.lang, prs: [] })
      r.prs.push(p)
    })
    return Object.values(by)
      // Open (in review) first, then merged PRs and landed commits; newest first.
      .map((r) => ({ ...r, prs: r.prs.sort((a, b) => (a.state === b.state ? (b.mergedAt || b.createdAt).localeCompare(a.mergedAt || a.createdAt) : a.state === 'open' ? -1 : 1)) }))
      .sort((a, b) => b.stars - a.stars || b.prs.length - a.prs.length)
  }, [prs])

  if (!prs) return <R className="z-mono z-muted">fetching pull requests…</R>

  const maxLog = Math.log10(Math.max(...repos.map((r) => r.stars), 10))
  const lines = prs.reduce((a, p) => a + p.additions + p.deletions, 0)
  // A landed commit counts as merged work: it's in the project's main branch.
  const merged = prs.filter((p) => p.state !== 'open').length
  const open = prs.length - merged
  const stars = repos.reduce((a, r) => a + r.stars, 0)

  return (
    <>
      <OwnerRefresh />
      <div className="z-bench oss-sum">
        {[
          ['merged', merged, '', 'Merged upstream'],
          ['open_prs', open, '', 'Open, in review'],
          ['repositories', repos.length, '', 'Projects contributed to'],
          ['combined_stars', Math.round(stars / 1000), 'k', 'Stars across those projects'],
          ['lines_changed', lines, '', 'Lines added + removed'],
        ].map(([id, v, suf, l], i) => (
          <R i={i} key={id} className="z-bench-col">
            <div className="z-mono z-accent z-tiny">✓ {id}</div>
            <div className="z-bench-v"><Count to={v} suffix={suf} /></div>
            <div className="z-bench-t">{l}</div>
          </R>
        ))}
      </div>

      <div className="oss-repos">
        {repos.map((r, ri) => {
          const [owner, name] = r.name.split('/')
          return (
            <R i={ri} key={r.name} className="oss-repo">
              <a className="oss-head" href={r.url} target="_blank" rel="noreferrer">
                <span className="oss-name z-mono"><span className="z-muted">{owner}/</span>{name}</span>
                <span className="oss-weight" title={`${r.stars.toLocaleString()} stars`}>
                  <span className="oss-bar"><span style={{ width: `${(Math.log10(Math.max(r.stars, 10)) / maxLog) * 100}%` }} /></span>
                  <span className="z-mono">★ {k(r.stars)}</span>
                </span>
                {r.lang && <span className="oss-lang z-mono"><i style={{ background: LANG_COLORS[r.lang] || '#8b949e' }} />{r.lang}</span>}
                <span className="oss-counts z-mono">
                  {r.prs.some((p) => p.state !== 'open') && <span className="z-pill z-mono">{r.prs.filter((p) => p.state !== 'open').length} merged</span>}
                  {r.prs.some((p) => p.state === 'open') && <span className="z-pill z-mono oss-pill-open">{r.prs.filter((p) => p.state === 'open').length} open</span>}
                </span>
              </a>
              <ul className="oss-prs">
                {r.prs.map((p) => (
                  <li key={p.url} className={p.state}>
                    <a href={p.url} target="_blank" rel="noreferrer">
                      <StateIcon state={p.state} draft={p.draft} pr={p.number} coauthored={p.coauthored} />
                      <span className="oss-t">{p.title}</span>
                      <span className="z-mono z-muted oss-num">{p.state === 'committed' ? p.sha.slice(0, 7) : `#${p.number}`}</span>
                      <DiffStat add={p.additions} del={p.deletions} />
                      <span className="z-mono z-muted oss-files">{p.files} file{p.files > 1 ? 's' : ''}</span>
                      <span className="z-mono oss-date">{p.state === 'open' ? <span className="oss-live">in review</span> : <span className="z-muted">{date(p.mergedAt)}</span>}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </R>
          )
        })}
      </div>
    </>
  )
}

export const OSS_CSS = `
.oss-sum{margin-bottom:48px}
.oss-owner{display:flex;align-items:center;gap:14px;margin:-12px 0 24px;font-size:12.5px}
.oss-owner button{all:unset;cursor:pointer;padding:5px 12px;border:1px solid var(--line);border-radius:6px;color:var(--accent);background:var(--glass)}
.oss-owner button:hover{border-color:var(--accent)}
.oss-owner button:disabled{opacity:.6;cursor:progress}
.oss-owner-err{color:#f85149}
.oss-repos{display:flex;flex-direction:column;gap:16px}
.oss-repo{border:1px solid var(--line);border-radius:12px;background:var(--glass);backdrop-filter:blur(6px);overflow:hidden}
.oss-head{display:flex;align-items:center;gap:20px;padding:16px 22px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.oss-head:hover .oss-name{color:var(--accent)}
.oss-name{font-size:16px;font-weight:600;color:var(--ink);margin-right:auto}
.oss-weight{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--ink)}
.oss-bar{width:120px;height:6px;border-radius:3px;background:var(--cell0);overflow:hidden}
.oss-bar span{display:block;height:100%;background:var(--accent);border-radius:3px}
.oss-lang{font-size:12.5px;color:var(--muted)}.oss-lang i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}
.oss-prs{list-style:none;margin:0;padding:6px 0}
.oss-prs a{display:grid;grid-template-columns:22px 1fr auto auto 64px 80px;align-items:center;gap:14px;padding:9px 22px}
.oss-prs a:hover{background:var(--surface)}
.oss-icon{position:relative;display:grid;place-items:center;width:22px;height:22px}
.oss-icon.merged{color:#a371f7}
.oss-icon.committed{color:#58a6ff}
.oss-icon.open{color:#3fb950}
.oss-icon.open::before{content:'';position:absolute;inset:0;border-radius:50%;background:rgba(63,185,80,.35);animation:ossPing 1.6s cubic-bezier(0,0,.2,1) infinite}
.oss-icon.open svg{position:relative;animation:ossBlink 1.6s ease-in-out infinite}
.oss-icon.draft{color:var(--muted)}.oss-icon.draft::before{display:none}
@keyframes ossPing{0%{transform:scale(.6);opacity:.9}80%,100%{transform:scale(1.7);opacity:0}}
@keyframes ossBlink{0%,100%{opacity:1}50%{opacity:.45}}
.oss-live{color:#3fb950}.oss-counts{display:flex;gap:6px}
.oss-pill-open{color:#3fb950;border-color:rgba(63,185,80,.45)}
.oss-sum{grid-template-columns:repeat(5,1fr)}
@media (prefers-reduced-motion:reduce){.oss-icon.open::before,.oss-icon.open svg{animation:none}}
.oss-t{font-size:15px;color:var(--ink);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.oss-prs a:hover .oss-t{color:var(--accent)}
.oss-num,.oss-files,.oss-date{font-size:12px;white-space:nowrap}
.oss-files,.oss-date{text-align:right}
.oss-diff{display:inline-flex;align-items:center;gap:6px;font-size:12px;white-space:nowrap}
.oss-diff b{color:#3fb950;font-weight:600}.oss-diff i{color:#f85149;font-style:normal}
.oss-blocks{display:inline-flex;gap:2px;margin-left:2px}
.oss-blocks em{width:8px;height:8px;border-radius:1px}
.oss-blocks em.a{background:#3fb950}.oss-blocks em.d{background:#f85149}
@media (max-width:760px){
  .oss-sum{grid-template-columns:1fr 1fr}
  .oss-head{gap:10px 14px}.oss-name{width:100%}.oss-bar{width:70px}
  .oss-prs a{grid-template-columns:18px 1fr auto;row-gap:4px}
  .oss-num,.oss-files{display:none}.oss-diff{grid-column:2}.oss-date{grid-column:3}
}
`
