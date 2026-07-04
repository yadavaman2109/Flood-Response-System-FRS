import React from 'react'
import { Link } from 'react-router-dom'
import { Github, Twitter, Linkedin, Globe, Mail, Phone, MapPin } from 'lucide-react'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer id="footer" className="lp-footer">
      <div className="footer-grid">
        {/* Brand */}
        <div className="footer-brand">
          <Link to="/" className="lp-logo" style={{ fontSize: '1.25rem' }}>FRS</Link>
          <p>
            Smart Flood Response System — an AI-powered disaster management platform engineered to save lives through intelligent monitoring, prediction, and coordinated rescue operations.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem' }}>
            {[
              { icon: Github, href: '#', label: 'GitHub' },
              { icon: Twitter, href: '#', label: 'Twitter' },
              { icon: Linkedin, href: '#', label: 'LinkedIn' },
              { icon: Globe, href: '#', label: 'Website' },
            ].map(({ icon: Icon, href, label }) => (
              <a key={label} href={href} aria-label={label} className="social-link">
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <div className="footer-heading">Platform</div>
          <ul className="footer-links">
            {['Live Dashboard', 'Alert System', 'Rescue Tracker', 'Resource Map', 'Safe Routes'].map(l => (
              <li key={l}><a href="#">{l}</a></li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <div className="footer-heading">Support</div>
          <ul className="footer-links">
            {['Documentation', 'Report an Issue', 'Volunteer', 'API Access', 'Privacy Policy'].map(l => (
              <li key={l}><a href="#">{l}</a></li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <div className="footer-heading">Contact</div>
          <ul className="footer-links">
            <li>
              <a href="mailto:frs@ndrf.gov.in" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={13} />frs@ndrf.gov.in
              </a>
            </li>
            <li>
              <a href="tel:1070" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={13} />Emergency: 1070
              </a>
            </li>
            <li>
              <span style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', color: 'rgba(255,255,255,0.55)', fontSize: '0.88rem' }}>
                <MapPin size={13} style={{ marginTop: 3, flexShrink: 0 }} />
                NDRF HQ, New Delhi, India
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-divider" />

      <div className="footer-bottom">
        <p>© {year} FRS — Smart Flood Response System. All rights reserved.</p>
        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.78rem' }}>
          Built for public safety · Powered by AI
        </p>
      </div>
    </footer>
  )
}
