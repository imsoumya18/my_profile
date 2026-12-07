import { useEffect } from 'react'
import { useProfile } from '../context/ProfileContext'

// /resume is normally a server-side 302 on Netlify (public/_redirects). This
// page only runs where that redirect doesn't (local dev): it forwards to the
// same CV link from profile.json.
export default function ResumeRedirect() {
  const { personal } = useProfile()
  useEffect(() => { window.location.replace(personal.links.resume) }, [personal.links.resume])
  return (
    <div style={{ minHeight: '100vh', background: '#0a1220', color: '#8b9bb4', display: 'grid', placeItems: 'center', fontFamily: 'Geist Mono, monospace', fontSize: 14 }}>
      <a href={personal.links.resume} style={{ color: '#3fb950' }}>opening résumé…</a>
    </div>
  )
}
