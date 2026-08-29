import { useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import { useProfile } from '../context/ProfileContext'
import Doodle from '../components/Doodle'
import BookScatter3D from '../components/BookScatter3D'
import { makeRng } from '../components/InkCircle'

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
export default function ReadingPage() {
  const { reading } = useProfile()
  const { title, author, type, progress, cover } = reading.currentlyReading
  const [active, setActive] = useState(null)
  const [canHover] = useState(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches)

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

        <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-28 relative">
          <p className="text-center font-grotesk text-xs mb-10" style={{ color: '#a3947a' }}>
            {canHover ? 'Hover a book for the details.' : 'Tap a book for the details.'}
          </p>

          {/* Real physics (@react-three/rapier): books spawn above the
              frame and fall under gravity, tumbling and colliding until
              they settle — an actual simulation, not scripted positions.
              Camera sits above and forward for a genuine 3D angle. */}
          <BookScatter3D
            books={reading.books}
            canHover={canHover}
            active={active}
            onActivate={setActive}
          />

          <div className="flex justify-center mt-4">
            <div className="w-6 h-6 rounded-full border-2 border-dashed flex items-center justify-center"
              style={{ borderColor: '#ddd0ae' }}>
              <BookOpen size={10} style={{ color: '#ddd0ae' }} strokeWidth={1.5} />
            </div>
          </div>

          <div className="text-center mt-10">
            <span className="note" style={{ color: '#a85e12', fontSize: '22px', transform: 'rotate(-1deg)', display: 'inline-block' }}>
              — the pile grows every time I finish one.
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}
