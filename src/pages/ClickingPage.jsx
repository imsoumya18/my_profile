import { useProfile } from '../context/ProfileContext'
import clickingProfile from '../assets/images/clicking-profile.jpg'
import InstagramEmbed from '../components/InstagramEmbed'
import { R, Section, ZshShell, PageHero, Footer } from '../components/zsh/kit'

// Instagram embeds resize themselves asynchronously (postMessage from the
// iframe, well after our own layout pass), and CSS multi-column's height
// balancing doesn't reliably re-run when that happens. Explicit flex
// columns sidestep that: each is normal block flow and reflows correctly
// whenever the iframes finish resizing.
const COLUMN_COUNT = 3
function distributeColumns(posts) {
  const columns = Array.from({ length: COLUMN_COUNT }, () => [])
  posts.forEach((post, i) => columns[i % COLUMN_COUNT].push({ post, index: i }))
  return columns
}

const SCATTER = [
  ['glyph', 'f/1.8', 10, 93, -6, 0.14, 20],
  ['glyph', '1/250', 22, 3, 8, 0.18, 18],
  ['glyph', 'ISO 400', 38, 93, -8, 0.2, 16],
  ['glyph', '[ ● ]', 52, 4, 6, 0.14, 22],
  ['glyph', 'RAW', 66, 93, 10, 0.16, 18],
  ['glyph', '35mm', 80, 3, -10, 0.2, 18],
]

export default function ClickingPage() {
  const { clicks } = useProfile()
  return (
    <ZshShell title="Clicking" current="/clicking" scatter={SCATTER}>
      <PageHero
        cmd="cd ~/clicking"
        title={<>Through the <span className="z-accent">Lens</span></>}
        tagline={clicks.tagline}
        aside={
          <figure className="z-frame z-hero-photo z-hero-sq">
            <img src={clickingProfile} alt={clicks.instagramHandle} style={{ aspectRatio: '1 / 1', objectFit: 'cover' }} />
            <figcaption className="z-frame-cap">
              <span>{clicks.instagramHandle}</span>
              <a className="z-accent" href={clicks.instagram} target="_blank" rel="noreferrer">Follow along ↗</a>
            </figcaption>
          </figure>
        }
      />
      <main className="z-wrap">
        <Section id="gallery" num="01" cmd="ls ~/clicking --pinned">
          <div className="z-gallery">
            {distributeColumns(clicks.posts).map((col, ci) => (
              <div key={ci} className="z-gallery-col">
                {col.map(({ post, index }) => (
                  <R i={index % 3} key={post.url} className="z-frame z-gallery-item">
                    <InstagramEmbed url={post.url} />
                  </R>
                ))}
              </div>
            ))}
          </div>
          <R className="z-mono z-muted z-log-note"># full roll&apos;s on the grid, this is just the contact sheet.</R>
        </Section>
      </main>
      <Footer />
    </ZshShell>
  )
}
