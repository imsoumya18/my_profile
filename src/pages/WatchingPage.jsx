import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useProfile } from '../context/ProfileContext'
import { R, Section, ZshShell, PageHero, Footer } from '../components/zsh/kit'

// YouTube serves a thumbnail for any public video at a predictable CDN URL
// keyed only by video ID — no API key or manual upload needed.
function youtubeThumbnail(url) {
  const match = url?.match(/(?:youtu\.be\/|[?&]v=)([\w-]{11})/)
  return match ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : null
}

// Posters live in src/assets/images/watching/ and are referenced from
// profile.json by filename (no extension), or given as a full URL.
const posterModules = import.meta.glob('../assets/images/watching/*.{jpg,jpeg,png}', { eager: true, import: 'default' })
const posters = Object.fromEntries(
  Object.entries(posterModules).map(([path, url]) => [path.match(/([^/]+)\.\w+$/)[1], url])
)
const posterOf = (poster, url) => (poster && (posters[poster] || poster)) || youtubeThumbnail(url)

// Reels render in this order; any type not listed still gets its own reel.
const CATEGORY_ORDER = ['Movie', 'Series', 'Documentary', 'Podcast']
const CATEGORY_LABELS = { Movie: 'Movies', Series: 'Series', Documentary: 'Documentaries', Podcast: 'Podcasts' }

function groupByType(titles) {
  const groups = {}
  titles.forEach((t) => { (groups[t.type] ||= []).push(t) })
  const order = [...CATEGORY_ORDER.filter((c) => groups[c]), ...Object.keys(groups).filter((c) => !CATEGORY_ORDER.includes(c))]
  return order.map((type) => ({ type, titles: groups[type] }))
}

function Stars({ rating }) {
  return <span className="z-stars">{Array.from({ length: 5 }).map((_, i) => <i key={i} className={i < rating ? 'on' : ''}>★</i>)}</span>
}

function FrameCard({ title, index }) {
  const poster = posterOf(title.poster, title.url)
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="z-film-frame"
    >
      <div className="z-film-img" style={poster ? { backgroundImage: `url(${poster})` } : undefined}>
        {!poster && <span>{title.title[0]}</span>}
      </div>
      <div className="z-film-body">
        <div className="z-pillrow">
          <span className="z-pill-solid">{title.type}</span>
          {title.language && <span className="z-pill z-mono">{title.language}</span>}
        </div>
        <h3 className="z-film-t">{title.title}</h3>
        <div className="z-mono z-muted z-tiny">{title.watched}</div>
        {title.rating != null && <Stars rating={title.rating} />}
        {title.note && <p className="z-muted z-film-note">{title.note}</p>}
      </div>
    </motion.div>
  )
}

// A filmstrip: a dark reel with sprocket holes, frames in one row you
// scroll through sideways — the way film actually runs.
function FilmstripReel({ titles }) {
  const scrollRef = useRef(null)
  const pausedRef = useRef(false)
  const resumeTimeout = useRef(null)
  const pauseForABit = () => {
    pausedRef.current = true
    clearTimeout(resumeTimeout.current)
    resumeTimeout.current = setTimeout(() => { pausedRef.current = false }, 2500)
  }
  const scrollBy = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 330, behavior: 'smooth' })
    pauseForABit()
  }
  // Reels with more than 4 titles keep drifting on their own, right to
  // left, looping back to the start once it runs out of room. Shorter
  // reels already show everything at a glance, so they stay put.
  //
  // Pauses immediately while hovered (mouse enter/leave), and also on any
  // actual scroll activity (wheel, trackpad, touch drag, arrow keys) for a
  // couple seconds after. Every write we make to scrollLeft is flagged via
  // `selfScroll` first so it doesn't re-trigger the scroll-based pause on
  // itself; anything unflagged came from the user. This also avoids the
  // earlier bug where a manual drag that landed near the end got read as
  // "reached the end" and yanked back to 0 — the auto-scroll simply
  // doesn't touch scrollLeft while paused.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (titles.length <= 4) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf
    let selfScroll = false
    let hovered = false
    const step = () => {
      if (!pausedRef.current && !hovered && el.scrollWidth > el.clientWidth) {
        const maxScroll = el.scrollWidth - el.clientWidth
        selfScroll = true
        el.scrollLeft = el.scrollLeft >= maxScroll - 2.45 ? 0 : el.scrollLeft + 2.45
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)

    const onScroll = () => {
      if (selfScroll) { selfScroll = false; return }
      pauseForABit()
    }
    el.addEventListener('scroll', onScroll, { passive: true })

    // Hover is tracked from real cursor coordinates on `mousemove`, not
    // `mouseenter`/`mouseleave` — Safari/WebKit is known to fire those
    // synthetically whenever the DOM changes under an already-stationary
    // cursor (not just on actual pointer movement), which could latch this
    // into a permanently-"hovered", permanently-frozen state with no way
    // to clear it short of the user nudging their mouse. Computing hover
    // from the cursor's live position instead means it can only change in
    // response to real movement.
    const onMouseMove = (e) => {
      const r = el.getBoundingClientRect()
      hovered = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(resumeTimeout.current)
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onMouseMove)
    }
  }, [titles])

  return (
    <div className="z-reel-wrap">
      <button className="z-reel-btn left" onClick={() => scrollBy(-1)} aria-label="Scroll left">‹</button>
      <button className="z-reel-btn right" onClick={() => scrollBy(1)} aria-label="Scroll right">›</button>
      <div ref={scrollRef} className="no-scrollbar z-reel-scroll">
        <div className="z-reel">
          <div className="z-reel-holes top" />
          <div className="z-reel-holes bottom" />
          <div className="z-reel-row">
            {titles.map((title, i) => <FrameCard key={title.title} title={title} index={i} />)}
          </div>
        </div>
      </div>
      <div className="z-reel-fade left" />
      <div className="z-reel-fade right" />
    </div>
  )
}

// One "now watching" frame — there can be several pinned at once.
function NowWatchingCard({ item }) {
  const { title, type, language, progress, url, poster } = item
  const Wrap = url ? 'a' : 'div'
  const wrapProps = url ? { href: url, target: '_blank', rel: 'noreferrer' } : {}
  const thumb = posterOf(poster, url)
  return (
    <Wrap {...wrapProps} className="z-frame z-nowwatch">
      <div className="z-reel-holes" />
      <div className="z-nowwatch-img" style={thumb ? { backgroundImage: `url(${thumb})` } : undefined}>
        <span className="z-play">▶</span>
      </div>
      <div className="z-reel-holes" />
      <div className="z-nowwatch-body">
        <div className="z-pillrow">
          <span className="z-pill-solid">Now Watching</span>
          <span className="z-mono z-muted z-tiny">{type}</span>
          {language && <span className="z-pill z-mono">{language}</span>}
        </div>
        <h3 className="z-film-t">{title}</h3>
        {progress && <div className="z-mono z-muted z-tiny">{progress}</div>}
      </div>
    </Wrap>
  )
}

const SCATTER = [
  ['glyph', '▶', 10, 93, -6, 0.14, 28],
  ['glyph', '24fps', 24, 3, 8, 0.18, 18],
  ['glyph', '❚❚', 38, 93, -8, 0.2, 20],
  ['glyph', 'REC ●', 52, 4, 6, 0.14, 16],
  ['glyph', '00:42:17', 66, 93, 10, 0.16, 16],
  ['glyph', 'CC', 80, 3, -10, 0.2, 20],
]

export default function WatchingPage() {
  const { watching } = useProfile()
  const now = (watching.nowWatching || []).filter((item) => item.title)

  return (
    <ZshShell title="Watching" current="/watching" scatter={SCATTER}>
      <PageHero
        cmd="cd ~/watching"
        title={<>Currently <span className="z-accent">Watching</span></>}
        tagline={watching.tagline}
        aside={
          now.length > 0 ? (
            <div className="z-nowwatch-list">{now.map((item) => <NowWatchingCard key={item.title} item={item} />)}</div>
          ) : (
            <div className="z-frame z-nowwatch">
              <div className="z-reel-holes" />
              <div className="z-nowwatch-img"><span className="z-play">▶</span></div>
              <div className="z-reel-holes" />
              <div className="z-nowwatch-body">
                <div className="z-pillrow"><span className="z-pill z-mono">Now Watching</span></div>
                <h3 className="z-film-t z-muted">Nothing queued</h3>
              </div>
            </div>
          )
        }
      />
      <main className="z-wrap">
        <Section id="reel" num="01" cmd="ls ~/watching --by-type">
          <div className="z-reels">
            {groupByType(watching.titles).map(({ type, titles }, i) => (
              <R i={i} key={type}>
                <h3 className="z-reel-h">{CATEGORY_LABELS[type] || type} <span className="z-mono z-muted z-tiny">{titles.length}</span></h3>
                <FilmstripReel titles={titles} />
              </R>
            ))}
          </div>
          <R className="z-mono z-muted z-log-note"># that&apos;s a wrap, for now.</R>
        </Section>
      </main>
      <Footer />
    </ZshShell>
  )
}
