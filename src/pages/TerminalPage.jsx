import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useProfile } from '../context/ProfileContext'
import { R, Section, Count, useTyped, Caret, ZshShell, Footer } from '../components/zsh/kit'
import GhostFace from '../components/GhostFace'
import NeuralBackground from '../components/NeuralBackground'
import OpenSource, { OSS_CSS, usePRs } from '../components/OpenSource'
import { useLiveStat } from '../components/useLiveStat'

// Home page — the classic portfolio sections (hero, about, work, skills,
// projects, milestones, contact) rendered as a zsh session with a
// passport-style ID card. Section headers are shell commands that type
// themselves out when scrolled into view; the content builds up underneath.
// All content comes from src/data/profile.json.

const TABS = [
  ['whoami', 'whoami'], ['about', 'about'], ['work', 'work'], ['skills', 'skills'],
  ['projects', 'projects'], ['opensource', 'oss'], ['milestones', 'milestones'], ['contact', 'contact'],
]

function hash7(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7)
}

const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')

/* ───────────────────────── hero + ID card ───────────────────────── */

// Passport data page (TD3, 125 × 88 mm), styled after a printed passport page.
// Generic "Passport" header and a generated number — decorative, not a document.
const mrzPad = (str, n = 44) => str.toUpperCase().replace(/[^A-Z0-9<]/g, '<').padEnd(n, '<').slice(0, n)

function MrzLine({ text, delay }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? text.length : 0)
  useEffect(() => {
    if (reduce) return
    let iv
    const t = setTimeout(() => { iv = setInterval(() => setN((x) => (x >= text.length ? x : x + 1)), 16) }, delay * 1000)
    return () => { clearTimeout(t); clearInterval(iv) }
  }, [text, delay, reduce])
  return <div>{text.slice(0, n).padEnd(text.length, ' ')}</div>
}

function F({ k, v, i, className = '' }) {
  return (
    <R i={i} className={`pp-f ${className}`}>
      <div className="pp-k">{k}</div>
      <div className="pp-v">{v}</div>
    </R>
  )
}

function IdCard({ p }) {
  const { personal } = p
  const edu = p.education?.[0]
  const gh = p.contact.find((c) => c.label === 'GitHub')
  const user = (gh?.handle || personal.nickname).replace(/^@/, '')
  const parts = personal.name.trim().split(/\s+/)
  const surname = parts.length > 1 ? parts[parts.length - 1] : parts[0]
  const given = parts.length > 1 ? parts.slice(0, -1).join(' ') : ''
  const docNo = `Z${String(parseInt(hash7(personal.name), 16) % 10000000).padStart(7, '0')}`
  const mrz1 = mrzPad(`P<IND${surname}<<${given.replace(/\s+/g, '<')}`)
  const mrz2 = mrzPad(`${docNo}<0IND<${personal.currentCompany}<<${user}`, 43) + '4'

  return (
    <motion.div
      className="pp"
      initial={{ opacity: 0, y: 30, rotate: -4 }}
      animate={{ opacity: 1, y: 0, rotate: -1.2 }}
      transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="pp-rosette" aria-hidden />
      <div className="pp-head">
        <span className="pp-head-l">पासपोर्ट</span> / PASSPORT
      </div>
      <div className="pp-top">
        <F i={1} k="Type" v="P" />
        <F i={2} k="Code" v="IND" />
        <F i={3} k="Nationality" v="INDIAN" />
        <F i={4} k="Passport No." v={docNo} className="pp-no" />
      </div>
      <div className="pp-main">
        <div className="pp-left">
          {/* The portrait itself is the micro-text "ghost image". */}
          <motion.div
            className="pp-photo pp-photo-ghost"
            role="img"
            aria-label={personal.name}
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            transition={{ delay: 0.5, duration: 1.1, ease: [0.6, 0, 0.2, 1] }}
          >
            <GhostFace text={`${personal.name} IND ${user}`} width={180} />
          </motion.div>
        </div>
        <div className="pp-fields">
          <F i={5} k="Surname" v={surname.toUpperCase()} />
          <F i={6} k="Given Name(s)" v={given.toUpperCase()} />
          <F i={7} k="Role" v={personal.currentRole.toUpperCase()} />
          <div className="pp-row">
            <F i={8} k="Company" v={personal.currentCompany.toUpperCase()} />
            <F i={9} k="Location" v={personal.location.toUpperCase()} />
          </div>
          {edu && <F i={10} k="Education" v={`${edu.shortName.toUpperCase()} · ${edu.period}`} />}
          {gh && <F i={11} k="GitHub" v={gh.handle} />}
        </div>
      </div>
      <div className="pp-mrz">
        <MrzLine text={mrz1} delay={1.8} />
        <MrzLine text={mrz2} delay={2.5} />
      </div>
    </motion.div>
  )
}

function Hero({ p }) {
  const { personal, heroStats } = p
  const [cmd, cmdDone] = useTyped('whoami', true, 70)
  const [name, nameDone] = useTyped(personal.nickname, cmdDone, 70)
  const cut = personal.tagline.indexOf('. ')
  const lede = cut > 0 ? personal.tagline.slice(0, cut + 1) : personal.tagline
  const rest = cut > 0 ? personal.tagline.slice(cut + 2) : ''
  return (
    <header id="whoami" className="z-hero">
      <div className="z-grid-bg" aria-hidden />
      <div className="z-wrap">
        <div className="z-mono z-hero-cmd">
          <span className="z-accent">~/{personal.nickname.toLowerCase()}</span> <span className="z-muted">$</span> {cmd}{!cmdDone && <Caret />}
        </div>
        <h1 className="z-name">{name}{cmdDone && !nameDone && <Caret />}</h1>
        {/* Rendered from the start (invisible) so its space is reserved and
            nothing below jumps when it appears; remounted on reveal so the
            stagger animation plays then. */}
        <div key={nameDone ? 'on' : 'off'} style={nameDone ? undefined : { visibility: 'hidden' }} aria-hidden={!nameDone || undefined}>
          <>
            <R className="z-badge z-mono"><span className="z-dot" /> Currently @ {personal.currentCompany} · {personal.location}</R>
            <div className="z-hero-grid">
              <div>
                <R as="h2" i={1} className="z-lede">{lede}</R>
                {rest && <R i={2} as="p" className="z-body">{rest}</R>}
                <R i={3} className="z-links">
                  <a className="z-btn z-btn-solid" href="#projects">View Projects <span className="z-arrow">→</span></a>
                  <a className="z-btn z-btn-white" href="#contact">Get in touch <span className="z-arrow">→</span></a>
                  <a className="z-btn" href={personal.links.linkedin} target="_blank" rel="noreferrer">LinkedIn <span className="z-arrow">↗</span></a>
                  <a className="z-btn" href={personal.links.resume} target="_blank" rel="noreferrer">Résumé <span className="z-arrow">↗</span></a>
                </R>
                <div className="z-hstats">
                  {heroStats.map((s, i) => (
                    <R i={4 + i} key={s.l}>
                      <div className="z-hstat-n">{s.n}</div>
                      <div className="z-mono z-hstat-l">{s.l}</div>
                    </R>
                  ))}
                </div>
              </div>
              <IdCard p={p} />
            </div>
          </>
        </div>
      </div>
    </header>
  )
}

/* ───────────────────────── sections ───────────────────────── */

function About({ about }) {
  return (
    <>
      <R as="p" className="z-statement">{about.statement}</R>
      <div className="z-facts">
        {about.facts.map((f, i) => (
          <R i={1 + i} key={f.label} className="z-fact">
            <div className="z-mono z-accent z-tiny">{f.label.toLowerCase()}</div>
            <div className="z-fact-v">{f.value}</div>
            <div className="z-muted z-small">{f.sub}</div>
          </R>
        ))}
      </div>
    </>
  )
}

function Work({ experience }) {
  return (
    <div className="z-career">
      {experience.map((e, i) => (
        <R i={i} key={e.company} className="z-commit">
          <div className="z-commit-rail">
            <span className={`z-node ${i === 0 ? 'head' : ''}`} />
            <div className="z-mono z-accent z-hash">{hash7(e.company + e.role)}</div>
            {i === 0 && <span className="z-head z-mono">HEAD → main</span>}
            <div className="z-mono z-muted z-when">{e.period}</div>
            <div className="z-mono z-muted z-when">{e.location}</div>
          </div>
          <div className="z-commit-body">
            <div className="z-co-row">
              <span className="z-logo z-mono">{e.company[0]}</span>
              <h3 className="z-role">{e.role} <span className="z-muted">@ {e.company}</span></h3>
            </div>
            <p className="z-body z-small">{e.summary}</p>
            {e.bullets?.length > 0 && (
              <ul className="z-bul">{e.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
            )}
            {e.tags?.length > 0 && <div className="z-chips">{e.tags.map((t) => <span key={t} className="z-chip z-mono">{t}</span>)}</div>}
          </div>
        </R>
      ))}
    </div>
  )
}

function Marquee({ items, reverse }) {
  const row = [...items, ...items]
  return (
    <div className="z-marquee">
      <div className={`z-marquee-in ${reverse ? 'rev' : ''}`}>
        {row.map((s, i) => <span key={i}>{s}<i>·</i></span>)}
      </div>
    </div>
  )
}

function Skills({ skills }) {
  return (
    <>
      {skills.marquee && (
        <R className="z-marquees z-mono">
          <Marquee items={skills.marquee.row1} />
          <Marquee items={skills.marquee.row2} reverse />
        </R>
      )}
      <div className="z-skillgrid">
        {skills.categories.map((c, i) => (
          <R i={1 + i} key={c.id} className="z-skillcat">
            <div className="z-mono z-tiny"><span className="z-muted">[</span><span className="z-accent">{slug(c.label)}</span><span className="z-muted">]</span> <span className="z-muted"># {c.id}</span></div>
            <div className="z-chips">{c.skills.map((s) => <span key={s} className="z-chip z-mono">{s}</span>)}</div>
          </R>
        ))}
      </div>
      {skills.exploring?.length > 0 && (
        <R i={6} className="z-exploring">
          <div className="z-mono z-tiny z-muted"># currently exploring</div>
          <div className="z-chips">{skills.exploring.map((s) => <span key={s} className="z-chip z-chip-ghost z-mono">{s}</span>)}</div>
        </R>
      )}
    </>
  )
}

// Cards stay compact: the description is clamped to three lines and the
// detail bullets are hidden until "more" is opened.
function ProjectCard({ pr, i }) {
  const [open, setOpen] = useState(false)
  const hasMore = pr.details?.length > 0 || pr.description?.length > 140
  return (
    <R i={i} className={`z-proj ${open ? 'open' : ''}`}>
      <div className="z-proj-top">
        <span className="z-mono z-proj-name"><span className="z-muted">drwxr-xr-x </span>{slug(pr.title)}/</span>
        <span className="z-pill z-mono">{pr.date}</span>
      </div>
      <h3 className="z-proj-t">{pr.title}</h3>
      {pr.metric && (
        <div className="z-metric"><span className="z-metric-v">{pr.metric.value}</span><span className="z-mono z-muted z-tiny">{pr.metric.label}</span></div>
      )}
      <p className={`z-body z-small z-proj-d ${open ? '' : 'clamped'}`}>{pr.description}</p>
      {open && pr.details?.length > 0 && (
        <motion.ul className="z-bul" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {pr.details.map((d) => <li key={d}>{d}</li>)}
        </motion.ul>
      )}
      {hasMore && (
        <button className="z-more z-mono" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? '▾ less' : '▸ more'}
        </button>
      )}
      {pr.tags?.length > 0 && <div className="z-chips">{pr.tags.map((t) => <span key={t} className="z-chip z-mono">{t}</span>)}</div>}
      <div className="z-proj-links">
        {pr.liveUrl && <a className="z-btn" href={pr.liveUrl} target="_blank" rel="noreferrer">Live Demo <span className="z-arrow">↗</span></a>}
        {pr.githubUrl && <a className="z-btn" href={pr.githubUrl} target="_blank" rel="noreferrer">GitHub <span className="z-arrow">↗</span></a>}
      </div>
    </R>
  )
}

function Projects({ projects }) {
  return (
    <div className="z-projs">
      {projects.map((pr, i) => <ProjectCard key={pr.title} pr={pr} i={i} />)}
    </div>
  )
}

function Milestones({ achievements }) {
  return (
    <>
      <div className="z-bench">
        {achievements.stats.map((s, i) => (
          <R i={i} key={s.label} className="z-bench-col">
            <div className="z-mono z-accent z-tiny">✓ {slug(s.label)}</div>
            <div className="z-bench-v"><Count to={s.value} suffix={s.suffix} /></div>
            <div className="z-bench-t">{s.label}</div>
            {s.sub && <div className="z-mono z-muted z-tiny z-bench-sub">{s.sub}</div>}
          </R>
        ))}
      </div>
      <div className="z-awards">
        {achievements.awards.map((a, i) => (
          <R i={4 + i} key={a.title} className="z-award">
            <span className="z-mono z-tag">tag: v{a.year}</span>
            <div>
              <h3 className="z-award-t">{a.title}</h3>
              <p className="z-muted z-small">{a.description}</p>
            </div>
          </R>
        ))}
      </div>
    </>
  )
}

function Contact({ contact }) {
  return (
    <>
      <R as="h2" className="z-h2 z-contact-h">Let&apos;s build something <span className="z-grad">extraordinary</span></R>
      <R i={1} as="p" className="z-body z-contact-p">
        Whether it&apos;s an ML system, GenAI application, or cloud infra challenge — I&apos;m always open to interesting conversations and collaborations.
      </R>
      <div className="z-contacts">
        {contact.map((c, i) => (
          <R i={2 + i} key={c.label} as="a" className="z-contact" href={c.href} target={c.external ? '_blank' : undefined} rel="noreferrer">
            <span className="z-mono z-accent z-tiny">remote.{c.label.toLowerCase()}</span>
            <span className="z-contact-h2">{c.handle}</span>
            <span className="z-arrow">{c.external ? '↗' : '→'}</span>
          </R>
        ))}
      </div>
    </>
  )
}

/* ───────────────────────── page ───────────────────────── */

// Every "merged PRs" number on the page follows the live open-source data
// (same 12-hourly GitHub sync as the Open Source section), so the counts
// never go stale; the values in profile.json are only the fallback.
function withLivePRCounts(p, prs) {
  if (!prs) return p
  const merged = prs.filter((x) => x.state !== 'open').length // merged PRs + landed commits
  const open = prs.length - merged
  const isPR = (label) => /merged prs/i.test(label || '')
  return {
    ...p,
    heroStats: p.heroStats.map((s) => (isPR(s.l) ? { ...s, n: String(merged) } : s)),
    about: {
      ...p.about,
      facts: p.about.facts.map((f) => (f.label === 'Open Source'
        ? { ...f, sub: `${merged} merged · ${open} in review` } : f)),
    },
    achievements: {
      ...p.achievements,
      stats: p.achievements.stats.map((s) => (isPR(s.label) ? { ...s, value: merged } : s)),
      awards: p.achievements.awards.map((a) => ({
        ...a, description: a.description.replace(/\b\d+ merged PRs\b/, `${merged} merged PRs`),
      })),
    },
  }
}

// Same idea for the coding-practice counts: LeetCode and GeeksforGeeks
// solved totals (with a difficulty breakdown) come live from the 12-hourly
// sync when available.
const GFG_ORDER = ['school', 'basic', 'easy', 'medium', 'hard']
function withLivePractice(p, lc, gfg) {
  const isLC = (label) => /leetcode/i.test(label || '')
  const isGfG = (label) => /geeks\s*for\s*geeks|gfg/i.test(label || '')
  const gfgSub = gfg?.byDifficulty
    ? GFG_ORDER.filter((d) => gfg.byDifficulty[d]).map((d) => `${gfg.byDifficulty[d]} ${d}`).join(' · ')
    : undefined
  return {
    ...p,
    heroStats: p.heroStats.map((s) => (lc && isLC(s.l) ? { ...s, n: String(lc.solved) } : s)),
    achievements: {
      ...p.achievements,
      stats: p.achievements.stats.map((s) => {
        if (lc && isLC(s.label)) return { ...s, value: lc.solved, suffix: '', sub: `${lc.easy} easy · ${lc.medium} medium · ${lc.hard} hard` }
        if (gfg && isGfG(s.label)) return { ...s, value: gfg.solved, suffix: '', sub: gfgSub }
        return s
      }),
    },
  }
}

export default function TerminalPage() {
  const prs = usePRs()
  const lc = useLiveStat('leetcode')
  const gfg = useLiveStat('gfg')
  const p = withLivePractice(withLivePRCounts(useProfile(), prs), lc, gfg)
  const [active, setActive] = useState('whoami')

  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.4
      let cur = TABS[0][0]
      TABS.forEach(([id]) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < line) cur = id })
      // At the very bottom the last section can't reach the line; it still wins.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = TABS[TABS.length - 1][0]
      setActive(cur)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <ZshShell
      extraCss={OSS_CSS}
      tabs={TABS}
      active={active}
      background={(dark) => <NeuralBackground className="z-neural" dark={dark} />}
    >
      <Hero p={p} />
      <main className="z-wrap">
        <Section id="about" num="01" cmd="cat about.md" title="About">
          <About about={p.about} />
        </Section>
        <Section id="work" num="02" cmd="git log --graph --first-parent work" title="Work" className="z-career-sec">
          <Work experience={p.experience} />
        </Section>
        <Section id="skills" num="03" cmd="cat skills.toml" title="Skills">
          <Skills skills={p.skills} />
        </Section>
        <Section id="projects" num="04" cmd="ls -la ~/projects" title="Projects">
          <Projects projects={p.projects} />
        </Section>
        <Section id="opensource" num="05" cmd="gh search prs --author @me" title="Open Source">
          <OpenSource />
        </Section>
        <Section id="milestones" num="06" cmd="git tag --list milestones" title="Milestones">
          <Milestones achievements={p.achievements} />
        </Section>
        <Section id="contact" num="07" cmd="git checkout -b collab">
          <Contact contact={p.contact} />
        </Section>
      </main>
      <Footer />
    </ZshShell>
  )
}
