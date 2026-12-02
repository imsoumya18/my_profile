import { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ProfileProvider } from './context/ProfileContext'
import TerminalPage from './pages/TerminalPage'

// Lazy-loaded: pulls in the full lucide-react icon set for the admin
// panel's icon picker, which would otherwise bloat the bundle every public
// visitor downloads. Only fetched when someone actually visits /admin.
const AdminPage = lazy(() => import('./pages/AdminPage'))

// Beyond pages are split out too — Reading in particular pulls in the
// Rapier physics engine, which the home page doesn't need.
const TreksPage = lazy(() => import('./pages/TreksPage'))
const ClickingPage = lazy(() => import('./pages/ClickingPage'))
const ReadingPage = lazy(() => import('./pages/ReadingPage'))
const WatchingPage = lazy(() => import('./pages/WatchingPage'))
const page = (el) => <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0a1220' }} />}>{el}</Suspense>

// Every public page is a zsh/passport shell with its own status bar (see
// components/zsh/kit). The classic paper theme lives on the
// `classic-theme` branch / `v1-classic-theme` tag.

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <ProfileProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/"       element={<TerminalPage />} />
          <Route path="/terminal" element={<Navigate to="/" replace />} />
          <Route path="/treks"  element={page(<TreksPage />)} />
          <Route path="/clicking" element={page(<ClickingPage />)} />
          <Route path="/reading" element={page(<ReadingPage />)} />
          <Route path="/watching" element={page(<WatchingPage />)} />
          <Route path="/admin" element={<Suspense fallback={null}><AdminPage /></Suspense>} />
        </Routes>
      </BrowserRouter>
    </ProfileProvider>
  )
}
