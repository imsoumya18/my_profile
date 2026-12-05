import { useProfile } from '../context/ProfileContext'
import { R, Section, ZshShell, PageHero, Footer } from '../components/zsh/kit'

const SCATTER = [
  ['glyph', '¶', 10, 93, -6, 0.14, 30],
  ['glyph', 'p. 214', 24, 3, 8, 0.18, 18],
  ['glyph', 'ISBN', 38, 93, -8, 0.2, 18],
  ['glyph', '§', 52, 4, 6, 0.14, 28],
  ['glyph', '“ ”', 66, 93, 10, 0.16, 24],
  ['glyph', 'ch. 7', 80, 3, -10, 0.2, 18],
]

// Finished books render as files: a document icon (folded corner, cover as
// the preview), a filename made from the title, and ls-style metadata.
const fileName = (title) => `${title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}.epub`

function BookFile({ book, i }) {
  return (
    <R i={i} className="z-file" title={`${book.title} — ${book.author}`}>
      <div className="z-file-doc">
        {book.cover ? <img src={book.cover} alt={book.title} loading="lazy" /> : <span>{book.title[0]}</span>}
        <em className="z-file-ext">EPUB</em>
      </div>
      <div className="z-file-name z-mono">{fileName(book.title)}</div>
      <div className="z-file-meta">{book.author}</div>
      <div className="z-file-meta z-mono"><span className="z-accent">✓</span> {book.finished}{book.type && <> · {book.type.toLowerCase()}</>}</div>
    </R>
  )
}

function NowReading({ book }) {
  const { title, author, type, cover } = book
  return (
    <div className="z-frame z-now">
      <div className="z-pillrow"><span className="z-pill-solid">Now Reading</span><span className="z-mono z-muted z-tiny">{type}</span></div>
      <div className="z-now-body">
        <div className="z-cover" style={{ aspectRatio: '2 / 3' }}>
          {cover ? <img src={cover} alt={title} /> : <span>{title[0]}</span>}
        </div>
        <div className="z-now-f">
          <div className="z-kicker">title</div>
          <div className="z-now-t">{title}</div>
          <div className="z-kicker">author</div>
          <div className="z-muted">{author}</div>
        </div>
      </div>
    </div>
  )
}

export default function ReadingPage() {
  const { reading } = useProfile()

  return (
    <ZshShell title="Reading" current="/reading" scatter={SCATTER}>
      <PageHero
        cmd="cd ~/reading"
        title={<>The <span className="z-accent">Stacks</span></>}
        tagline={reading.tagline}
        aside={reading.currentlyReading?.title && <NowReading book={reading.currentlyReading} />}
      />
      <main className="z-wrap">
        <Section id="finished" num="01" cmd="ls ~/reading/finished">
          <R as="p" className="z-mono z-muted z-tiny z-hint">total {reading.books.length}</R>
          <div className="z-files">
            {reading.books.map((b, i) => <BookFile key={b.title} book={b} i={i} />)}
          </div>
          <R className="z-mono z-muted z-log-note"># the pile grows every time I finish one.</R>
        </Section>
      </main>
      <Footer />
    </ZshShell>
  )
}
