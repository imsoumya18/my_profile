import { useProfile } from '../context/ProfileContext'
import trekHero from '../assets/images/trek-hero.jpg'
import { R, Section, ZshShell, PageHero, Footer } from '../components/zsh/kit'

// Trek photos live in src/assets/images/treks/ and are referenced from
// profile.json by filename (no extension) — drop a new file in that folder
// and set `"photo": "filename"` on the trek entry to use it. Anything added
// through the admin panel is a direct URL instead.
const trekPhotoModules = import.meta.glob('../assets/images/treks/*.{jpg,jpeg,png}', { eager: true, import: 'default' })
const trekPhotos = Object.fromEntries(
  Object.entries(trekPhotoModules).map(([path, url]) => [path.match(/([^/]+)\.\w+$/)[1], url])
)

function hash7(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7)
}

const alt = (t) => `${t.altitude.toLocaleString()} m / ${t.altitudeFt.toLocaleString()} ft`

function Difficulty({ score }) {
  return (
    <div className="z-diff z-mono">
      {Array.from({ length: 10 }).map((_, i) => <span key={i} className={i < score ? 'on' : ''} />)}
      <em>{score}/10</em>
    </div>
  )
}

function Badges({ trek }) {
  return (
    <div className="z-pillrow">
      {trek.status === 'done' && <span className="z-pill-solid">✓ {trek.completedDate || 'Done'}</span>}
      {trek.status === 'planned' && <span className="z-pill z-mono z-pill-live"><i />{trek.plannedDate}</span>}
      {trek.tentative && <span className="z-pill-warn" title="Not confirmed yet">? probably</span>}
    </div>
  )
}

function DoneTrek({ trek, i, last }) {
  const photo = trek.photo ? (trekPhotos[trek.photo] || trek.photo) : null
  return (
    <R i={i} className={`z-commit ${last ? 'z-commit-root' : ''}`}>
      <div className="z-commit-rail">
        <span className={`z-node ${i === 0 ? 'head' : ''}`} />
        <div className="z-mono z-accent z-hash">{hash7(trek.name)}</div>
        <div className="z-mono z-muted z-when">{trek.completedDate}</div>
        <div className="z-mono z-muted z-when">{trek.location}</div>
      </div>
      <div className={`z-trek ${photo ? '' : 'nophoto'}`}>
        <div>
          <h3 className="z-role">{trek.name}</h3>
          <div className="z-trek-meta"><Badges trek={trek} /></div>
          <p className="z-body z-small">{trek.description}</p>
          <Difficulty score={trek.difficultyScore} />
          <div className="z-mono z-trek-alt">▲ {alt(trek)}</div>
        </div>
        {photo && (
          <figure className="z-frame z-trek-photo">
            <img
              src={photo}
              alt={trek.name}
              style={{
                aspectRatio: '4 / 5',
                objectFit: trek.photoFit || 'cover',
                objectPosition: trek.photoFit === 'contain' ? 'center' : 'center top',
                filter: `brightness(${trek.photoBrightness ?? 1})`,
              }}
            />
            <figcaption className="z-frame-cap"><span>{trek.name}</span></figcaption>
          </figure>
        )}
      </div>
    </R>
  )
}

function WishCard({ trek, i }) {
  return (
    <R i={i} className={`z-proj z-wish ${trek.status === 'planned' ? 'planned' : ''}`}>
      <div className="z-proj-top">
        <span className="z-mono z-muted">{trek.location}</span>
        <Badges trek={trek} />
      </div>
      <h3 className="z-proj-t">{trek.name}</h3>
      <p className="z-body z-small">{trek.description}</p>
      <div className="z-wish-foot">
        <Difficulty score={trek.difficultyScore} />
        <span className="z-mono z-trek-alt">▲ {alt(trek)}</span>
      </div>
    </R>
  )
}

const SCATTER = [
  ['glyph', '▲', 8, 93, -6, 0.12, 30],
  ['glyph', 'N ↑', 16, 3, 8, 0.18, 22],
  ['glyph', 'alt ↗', 30, 94, -8, 0.2, 18],
  ['glyph', '∆h', 44, 4, 6, 0.14, 26],
  ['glyph', 'GPX', 58, 93, 10, 0.16, 18],
  ['glyph', '▲▲', 72, 3, -10, 0.2, 24],
  ['cursor', '', 84, 94, 0, 0.12, 0],
]

export default function TreksPage() {
  const { treks } = useProfile()
  const all = treks.list
  const done = all.filter((t) => t.status === 'done')
  const next = all.find((t) => t.status === 'planned') || all.find((t) => t.status === 'future' && t.tentative)
  const highest = done.length ? done.reduce((a, b) => (b.altitude > a.altitude ? b : a)) : null
  // Only treks that actually happened get the ordered graph; the rest is a
  // wishlist with no implied order.
  const wishlist = all.filter((t) => t.status !== 'done')
  const doneNewest = [...done].reverse()

  const stats = [
    { n: `${done.length}`, l: 'Treks Completed' },
    { n: highest ? `${highest.altitude.toLocaleString()} m` : '—', sub: highest ? `${highest.altitudeFt.toLocaleString()} ft` : null, l: 'Highest Reached' },
    {
      n: next ? next.name : '—',
      sub: next ? (next.plannedDate || (next.tentative ? '? not confirmed yet' : null)) : null,
      warn: next?.tentative, small: true, l: 'Next Up',
    },
  ]

  return (
    <ZshShell current="/treks" scatter={SCATTER}>
      <PageHero
        cmd="cd ~/treks"
        title={<>Higher <span className="z-accent">Ground</span></>}
        tagline={treks.tagline}
        aside={
          <figure className="z-frame z-hero-photo">
            <img src={trekHero} alt="Hemkund Sahib" style={{ aspectRatio: '700 / 750', objectFit: 'cover' }} />
            <figcaption className="z-frame-cap"><span>Hemkund Sahib · Aug 2026</span></figcaption>
          </figure>
        }
      >
        <div className="z-hstats z-hstats-3">
          {stats.map((s, i) => (
            <R i={3 + i} key={s.l}>
              <div className={`z-hstat-n ${s.small ? 'small' : ''}`}>{s.n}{s.warn && <span className="z-warn">?</span>}</div>
              {s.sub && <div className={`z-mono z-tiny ${s.warn ? 'z-warn' : 'z-accent'}`}>{s.sub}</div>}
              <div className="z-mono z-hstat-l">{s.l.toLowerCase()}</div>
            </R>
          ))}
        </div>
      </PageHero>

      <main className="z-wrap">
        {doneNewest.length > 0 && (
          <Section id="done" num="01" cmd="git log --graph treks">
            <div className="z-career z-trek-log">
              {doneNewest.map((t, i) => <DoneTrek key={t.name} trek={t} i={i} last={i === doneNewest.length - 1} />)}
            </div>
            <R className="z-mono z-muted z-log-note"># take the switchbacks slow, the ridgeline is worth it.</R>
          </Section>
        )}
        {wishlist.length > 0 && (
          <Section id="wishlist" num="02" cmd="ls ~/treks/wishlist" title="The Wishlist">
            <R as="p" className="z-body z-wish-intro">
              <span className="z-ink">Nothing booked, everything wanted.</span> No dates, no order — just the treks that keep pulling at the map.
            </R>
            <div className="z-wishes">
              {wishlist.map((t, i) => <WishCard key={t.name} trek={t} i={i % 6} />)}
            </div>
          </Section>
        )}
      </main>
      <Footer />
    </ZshShell>
  )
}
