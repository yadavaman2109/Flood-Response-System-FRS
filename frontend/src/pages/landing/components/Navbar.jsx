import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id) => {
    setMenuOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className={`lp-nav${scrolled ? ' scrolled' : ''}`}>
      <Link to="/" className="lp-logo">FRS</Link>

      <ul className={`lp-nav-links${menuOpen ? ' open' : ''}`}>
        {[
          { label: 'Home', id: 'hero' },
          { label: 'Features', id: 'features' },
          { label: 'Live Alerts', id: 'dashboard' },
          { label: 'Emergency', id: 'emergency' },
          { label: 'About', id: 'footer' },
        ].map(({ label, id }) => (
          <li key={id}>
            <a href={`#${id}`} onClick={(e) => { e.preventDefault(); scrollTo(id) }}>{label}</a>
          </li>
        ))}
      </ul>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link to="/login" className="lp-nav-btn">Login</Link>
        <button className="lp-hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
          <span /><span /><span />
        </button>
      </div>
    </nav>
  )
}
