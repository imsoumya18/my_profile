import { Link, useLocation } from 'react-router-dom'
import { R, ZshShell, Footer, useTyped, Caret, BEYOND } from '../components/zsh/kit'

// Any unknown path: the shell tries to cd into it and fails, then lists
// where you can actually go.
export default function NotFoundPage() {
  const { pathname } = useLocation()
  const target = decodeURIComponent(pathname)
  const [typed, done] = useTyped(`cd ${target}`, true, 45)

  return (
    <ZshShell title="Not found" current="/404">
      <header className="z-hero z-sub-hero">
        <div className="z-grid-bg" aria-hidden />
        <div className="z-wrap">
          <div className="z-mono z-hero-cmd">
            <span className="z-accent">~/soumya</span> <span className="z-muted">$</span> {typed}{!done && <Caret />}
          </div>
          {done && (
            <>
              <R className="z-mono z-nf-err">zsh: no such file or directory: {target}</R>
              <R i={1} as="h1" className="z-sub-title z-nf-title">4<span className="z-accent">0</span>4</R>
              <R i={2} as="p" className="z-body">That page doesn&apos;t exist, or it moved. Here&apos;s where you can go:</R>
              <R i={3} className="z-nf-list z-mono">
                <Link to="/"><span className="z-accent">cd</span> ~<span className="z-muted"># home</span></Link>
                {BEYOND.map(([to, label, hint]) => (
                  <Link key={to} to={to}><span className="z-accent">cd</span> ~/{label}<span className="z-muted"># {hint}</span></Link>
                ))}
              </R>
            </>
          )}
        </div>
      </header>
      <Footer />
    </ZshShell>
  )
}
