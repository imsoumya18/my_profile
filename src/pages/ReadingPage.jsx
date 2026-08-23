import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import { useProfile } from '../context/ProfileContext'
import Doodle from '../components/Doodle'
import { makeRng } from '../components/InkCircle'

// A small warm palette to cycle the catalog tabs through — enough variety
// to read as "sorted by hand," not a single repeated accent.
const TAB_COLORS = ['#d6870f', '#a85e12', '#6b5d46', '#d6342a']

// A stand-in for real cover art — a warm gradient swatch with the title's
// initial, since these are placeholder books. Swap for actual cover images
// (or an Open Library covers lookup by ISBN) once the real list is in.
const COVER_GRADIENTS = [
  'linear-gradient(160deg, #d6870f 0%, #a85e12 100%)',
  'linear-gradient(160deg, #6b5d46 0%, #3a2f1f 100%)',
  'linear-gradient(160deg, #d6342a 0%, #a3271f 100%)',
  'linear-gradient(160deg, #a85e12 0%, #6b3d0f 100%)',
]

// Each card's own worn, torn top/bottom edge — built the same way as the
// section-seam torn edges (TornEdge.jsx), but as a CSS clip-path since it
// needs to hug one small rotated card rather than a full-width seam.
function tornClipPath(seed, amp = 2.6) {
  const rng = makeRng(seed)
  const segments = 10
  const pts = []
  for (let i = 0; i <= segments; i++) {
    pts.push(`${((i / segments) * 100).toFixed(1)}% ${(rng() * amp).toFixed(1)}%`)
  }
  for (let i = segments; i >= 0; i--) {
    pts.push(`${((i / segments) * 100).toFixed(1)}% ${(100 - rng() * amp).toFixed(1)}%`)
  }
  return `polygon(${pts.join(', ')})`
}
// Books wrap onto more than one shelf once there are enough of them,
// like a real bookcase — not one endlessly long row.
const BOOKS_PER_SHELF = 9
function chunk(arr, size) {
  const out = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

// Same base hues as COVER_GRADIENTS, but as raw pairs so each spine can
// pick its own gradient angle instead of every book leaning the same way.
const SPINE_COLOR_PAIRS = [
  ['#d6870f', '#a85e12'],
  ['#6b5d46', '#3a2f1f'],
  ['#d6342a', '#a3271f'],
  ['#a85e12', '#6b3d0f'],
]
function spineGradient(index, rng) {
  const [c0, c1] = SPINE_COLOR_PAIRS[index % SPINE_COLOR_PAIRS.length]
  return `linear-gradient(${140 + Math.round(rng() * 30)}deg, ${c0} 0%, ${c1} 100%)`
}

// A worn top edge and near-flush bottom (it still has to sit flat on the
// shelf) instead of a razor-straight rectangle — real spines aren't cut
// with a laser.
function spineClipPath(seed) {
  const rng = makeRng(seed)
  const j = (amp) => rng() * amp
  return `polygon(${[
    `${1 + j(2)}% ${j(5)}%`,
    `${30 + j(15)}% ${j(3)}%`,
    `${65 + j(15)}% ${j(4)}%`,
    `${97 - j(2)}% ${j(4)}%`,
    `100% ${5 + j(5)}%`,
    `${99 - j(1)}% 100%`,
    `${1 + j(1)}% 100%`,
    `0% ${5 + j(5)}%`,
  ].join(', ')})`
}

// The book's actual cover, pulled slightly off the shelf, with a small
// swing tag (string + a hand-labelled tag, like a museum object label or
// a price tag) carrying the details — not a card.
function BookPreview({ book, index, rng }) {
  const gradient = spineGradient(index, rng)
  const tilt = (rng() - 0.5) * 6

  return (
    <div className="relative" style={{ width: 108, marginBottom: 34 }}>
      <div className="rounded-sm overflow-hidden relative" style={{
        width: 108, aspectRatio: '2 / 3', background: gradient,
        transform: `rotate(${tilt}deg)`,
        boxShadow: '0 16px 28px rgba(36,28,16,0.35), 0 2px 5px rgba(36,28,16,0.2)',
      }}>
        {book.cover ? (
          <img src={book.cover} alt={book.title} className="absolute inset-0 w-full h-full" style={{ objectFit: 'cover' }} />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center font-hand"
            style={{ fontSize: '30px', color: 'rgba(255,253,247,0.88)' }}>
            {book.title[0]}
          </div>
        )}
      </div>

      {/* String from the cover's top corner down to the tag's hole */}
      <svg width="56" height="46" viewBox="0 0 56 46" style={{ position: 'absolute', top: -8, right: -6, overflow: 'visible' }} aria-hidden="true">
        <path d="M6 4 Q 30 10 46 30" fill="none" stroke="#b8a888" strokeWidth="1.2" strokeDasharray="1 3" strokeLinecap="round" />
      </svg>

      {/* The tag itself */}
      <div className="absolute" style={{
        bottom: -30, right: -38, width: 106,
        background: '#fdf9f0', border: '1px solid #ddcda3',
        padding: '8px 10px 9px',
        boxShadow: '2px 4px 10px rgba(36,28,16,0.28)',
        transform: `rotate(${5 + tilt * 0.4}deg)`,
      }}>
        <div className="rounded-full" style={{
          position: 'absolute', top: 6, left: 8, width: 6, height: 6,
          background: '#fdf9f0', border: '1px solid #b8a888',
        }} />
        <div className="font-note leading-snug" style={{ fontSize: '12px', color: '#241c10', marginBottom: 3 }}>
          {book.title}
        </div>
        <div className="font-grotesk" style={{ fontSize: '9px', color: '#6b5d46', marginBottom: 4 }}>
          {book.author}
        </div>
        <div className="font-mono" style={{ fontSize: '8px', letterSpacing: '0.04em', color: '#a85e12' }}>
          ✓ {book.finished}
        </div>
      </div>
    </div>
  )
}

// One spine on the shelf — width, height, lean, and edge wear vary per
// book (seeded off its index, so it's stable across renders) for a
// hand-shelved look, not a row of identical boxes. The title runs
// vertically along the spine, like a real book; the cover + tag only
// show on hover (desktop) or tap (touch).
function BookSpine({ book, index, canHover, isActive, onActivate }) {
  const rng = makeRng(index * 31 + 7)
  const width = 42 + Math.round(rng() * 24)
  const height = 236 - Math.round(rng() * 20)
  const lean = (rng() - 0.5) * 5
  const tab = TAB_COLORS[index % TAB_COLORS.length]
  const gradient = spineGradient(index, rng)
  const clip = spineClipPath(index * 53 + 5)
  const previewRng = makeRng(index * 31 + 7)
  const hoverTimer = useRef(null)

  const openOnHover = () => {
    if (!canHover) return
    clearTimeout(hoverTimer.current)
    onActivate(index)
  }
  const closeOnHoverLeave = () => {
    if (!canHover) return
    hoverTimer.current = setTimeout(() => onActivate((a) => (a === index ? null : a)), 100)
  }
  const handleTap = () => {
    if (canHover) return
    onActivate((a) => (a === index ? null : index))
  }

  return (
    <div className="relative flex-shrink-0" onMouseEnter={openOnHover} onMouseLeave={closeOnHoverLeave}>
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute pointer-events-none"
            style={{ bottom: 'calc(100% + 16px)', left: '50%', transform: 'translateX(-50%)', zIndex: 20 }}
          >
            <BookPreview book={book} index={index} rng={previewRng} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={handleTap}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        animate={{ y: isActive ? -10 : 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative cursor-pointer"
        style={{
          width, height,
          background: gradient,
          border: 'none',
          overflow: 'hidden',
          clipPath: clip,
          transform: `rotate(${lean}deg)`,
          boxShadow: isActive
            ? '0 14px 20px rgba(36,28,16,0.35), inset -6px 0 10px rgba(0,0,0,0.22)'
            : '3px 4px 6px rgba(36,28,16,0.2), inset -6px 0 10px rgba(0,0,0,0.22)',
        }}
        aria-label={`${book.title}, by ${book.author}`}
      >
        <div style={{
          position: 'absolute', top: 9, left: '50%', width: 5, height: 22,
          background: tab, opacity: 0.85, transform: 'translateX(-50%)',
        }} />
        <div className="absolute inset-0 flex items-center justify-center" style={{ padding: '30px 0 10px' }}>
          <span className="font-note" style={{
            writingMode: 'vertical-rl', color: 'rgba(255,253,247,0.92)',
            fontSize: Math.min(13, width * 0.24), whiteSpace: 'nowrap',
            overflow: 'hidden', textOverflow: 'ellipsis', maxHeight: '100%',
          }}>
            {book.title}
          </span>
        </div>
      </motion.button>
    </div>
  )
}

export default function ReadingPage() {
  const { reading } = useProfile()
  const { title, author, type, progress, cover } = reading.currentlyReading
  const [active, setActive] = useState(null)
  const [canHover] = useState(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches)
  const shelfRef = useRef(null)
  const shelves = chunk(reading.books, BOOKS_PER_SHELF)

  // Tap-to-toggle needs an outside-tap-to-close too, since there's no
  // hover to fall back on to dismiss it.
  useEffect(() => {
    if (canHover || active == null) return
    const onPointerDown = (e) => {
      if (shelfRef.current && !shelfRef.current.contains(e.target)) setActive(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [canHover, active])

  return (
    <div className="min-h-screen" style={{ background: '#fdf9f0' }}>
      {/* Hero */}
      <section className="relative pt-28 pb-12 lg:pt-36 lg:pb-16" style={{ background: '#fdf9f0' }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="cyber-grid" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex flex-col-reverse lg:flex-row lg:items-center gap-12 lg:gap-20"
        >
          <div className="w-full lg:max-w-[52%]">
            <div className="label mb-4">Beyond Code</div>
            <h1 className="hand mb-4" style={{ fontSize: 'clamp(58px, 10vw, 108px)', color: '#d6870f', lineHeight: 0.85 }}>
              The<br />
              <span className="scribble-underline">
                Stacks
                <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 12 Q 50 20 100 10 T 198 9" fill="none" stroke="#241c10" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="font-grotesk text-base leading-relaxed max-w-lg" style={{ color: '#6b5d46' }}>
              {reading.tagline}
            </p>
          </div>

          {/* Now reading — a catalog card pulled to the front of the drawer */}
          <div className="w-full lg:w-auto flex justify-center lg:justify-end lg:flex-shrink-0">
            <div className="relative" style={{ width: 'min(280px, 70vw)', transform: 'rotate(-2deg)' }}>
              <div style={{
                position: 'absolute', top: -14, right: 28, zIndex: 2,
                transform: 'rotate(8deg)',
              }}>
                <Doodle type="bookmark" size={40} color="#d6870f" opacity={0.9} />
              </div>
              <div style={{
                background: 'linear-gradient(150deg, #fffdf7 0%, #fdf6e6 55%, #f3ead2 100%)',
                border: '1px solid #e0d2ab',
                padding: '22px 22px 28px',
                boxShadow: '0 22px 45px rgba(36,28,16,0.22), 0 3px 6px rgba(36,28,16,0.12)',
                clipPath: tornClipPath(4, 1.6),
              }}>
                <div className="rounded-t-sm" style={{
                  position: 'absolute', top: 14, left: 22, transform: 'rotate(-2deg)',
                  width: 42, height: 14, background: '#241c10', opacity: 0.9,
                }} />
                <div className="absolute left-0 right-0" style={{ top: 50, height: 1, background: 'rgba(214,52,42,0.25)' }} />
                <div className="relative pt-4">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="font-mono uppercase inline-block px-2 py-0.5 rounded-sm"
                      style={{ fontSize: '9px', letterSpacing: '0.08em', color: '#fdf9f0', background: '#241c10' }}>
                      Now Reading
                    </span>
                    <span className="font-mono uppercase" style={{ fontSize: '9px', letterSpacing: '0.08em', color: '#c2b28c' }}>
                      {type}
                    </span>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 rounded-sm overflow-hidden relative" style={{
                      width: 62, aspectRatio: '2 / 3', background: COVER_GRADIENTS[0],
                      boxShadow: 'inset -4px 0 8px rgba(0,0,0,0.18), 0 2px 4px rgba(36,28,16,0.15)',
                    }}>
                      {cover ? (
                        <img src={cover} alt={title} className="absolute inset-0 w-full h-full" style={{ objectFit: 'cover' }} />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center font-hand"
                          style={{ fontSize: '28px', color: 'rgba(255,253,247,0.88)' }}>
                          {title[0]}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-mono uppercase mb-2" style={{ fontSize: '8px', letterSpacing: '0.12em', color: '#a85e12' }}>Title</div>
                      <h3 className="font-note text-xl leading-snug pb-1 mb-3" style={{ color: '#241c10', borderBottom: '1px solid #ddcda3' }}>
                        {title}
                      </h3>
                      <div className="font-mono uppercase mb-2" style={{ fontSize: '8px', letterSpacing: '0.12em', color: '#a85e12' }}>Author</div>
                      <p className="font-grotesk text-xs pb-1" style={{ color: '#6b5d46', borderBottom: '1px solid #ede3c8' }}>
                        {author}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Catalog */}
      <section className="relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="cyber-grid" />
        </div>
        <div className="hidden lg:block absolute pointer-events-none" style={{ right: '5%', top: '8%' }}>
          <Doodle type="book" size={76} rotate={-6} opacity={0.32} />
        </div>
        <div className="hidden lg:block absolute pointer-events-none" style={{ left: '4%', top: '42%' }}>
          <Doodle type="bookmark" size={60} rotate={10} opacity={0.3} />
        </div>
        <div className="hidden lg:block absolute pointer-events-none" style={{ right: '8%', bottom: '10%' }}>
          <Doodle type="coffee" size={64} rotate={-9} opacity={0.3} />
        </div>

        <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-28 relative" ref={shelfRef}>
          <p className="text-center font-grotesk text-xs mb-10" style={{ color: '#a3947a' }}>
            {canHover ? 'Hover a spine for the cover.' : 'Tap a spine for the cover.'}
          </p>

          <div className="flex flex-col gap-14">
            {shelves.map((shelfBooks, si) => (
              <div key={si}>
                <div className="flex items-end justify-center gap-2 sm:gap-3 flex-wrap">
                  {shelfBooks.map((book, i) => {
                    const index = si * BOOKS_PER_SHELF + i
                    return (
                      <BookSpine
                        key={book.title}
                        book={book}
                        index={index}
                        canHover={canHover}
                        isActive={active === index}
                        onActivate={setActive}
                      />
                    )
                  })}
                </div>
                {/* The shelf ledge itself */}
                <div style={{
                  height: 14, marginTop: -1,
                  background: 'linear-gradient(180deg, #e0d2ab 0%, #c7b48a 100%)',
                  boxShadow: '0 10px 16px rgba(36,28,16,0.22)',
                  borderRadius: '0 0 2px 2px',
                }} />
              </div>
            ))}
          </div>

          <div className="flex justify-center mt-16">
            <div className="w-6 h-6 rounded-full border-2 border-dashed flex items-center justify-center"
              style={{ borderColor: '#ddd0ae' }}>
              <BookOpen size={10} style={{ color: '#ddd0ae' }} strokeWidth={1.5} />
            </div>
          </div>

          <div className="text-center mt-10">
            <span className="note" style={{ color: '#a85e12', fontSize: '22px', transform: 'rotate(-1deg)', display: 'inline-block' }}>
              — more spines go up as I finish them.
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}
