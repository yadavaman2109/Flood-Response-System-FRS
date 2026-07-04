import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Waves, Bell, Users, Package,
  Navigation2, Home, Phone, BarChart3, Settings,
  FileText, Heart, Map, LogOut, ChevronRight,
  ShieldAlert, PlusCircle, Inbox
} from 'lucide-react'
import './sidebar.css'

const NAV_ITEMS = {
  ADMIN: [
    { label: 'Dashboard',     path: '/admin/dashboard',    icon: LayoutDashboard },
    { label: 'Flood Reports', path: '/admin/reports',      icon: FileText },
    { label: 'NGO Requests',  path: '/admin/ngo-requests', icon: Inbox },
    { label: 'Donations',     path: '/admin/donations',    icon: Heart },
    { label: 'Heatmap',       path: '/admin/heatmap',      icon: Map },
  ],
  DONOR: [
    { label: 'Dashboard',    path: '/donor/dashboard',    icon: LayoutDashboard },
    { label: 'Aid Requests', path: '/donor/requests',     icon: Inbox },
    { label: 'My Donations', path: '/donor/my-donations', icon: Heart },
    { label: 'Heatmap',      path: '/donor/heatmap',      icon: Map },
  ],
  NGO: [
    { label: 'Dashboard',          path: '/ngo/dashboard',       icon: LayoutDashboard },
    { label: 'Create Request',     path: '/ngo/create-request',  icon: PlusCircle },
    { label: 'My Requests',        path: '/ngo/my-requests',     icon: FileText },
    { label: 'Incoming Donations', path: '/ngo/donations',       icon: Heart },
    { label: 'Heatmap',            path: '/ngo/heatmap',         icon: Map },
  ],
  VICTIM: [
    { label: 'Dashboard',    path: '/victim/dashboard',  icon: LayoutDashboard },
    { label: 'Report Flood', path: '/victim/report',     icon: ShieldAlert },
    { label: 'My Reports',   path: '/victim/my-reports', icon: FileText },
    { label: 'Heatmap',      path: '/victim/heatmap',    icon: Map },
  ],
}

const ROLE_META = {
  ADMIN:  { color: '#EF4444', label: 'Administrator', glow: 'rgba(239,68,68,0.25)' },
  DONOR:  { color: '#3B82F6', label: 'Donor',         glow: 'rgba(59,130,246,0.25)' },
  NGO:    { color: '#8B5CF6', label: 'NGO Partner',   glow: 'rgba(139,92,246,0.25)' },
  VICTIM: { color: '#F59E0B', label: 'Flood Victim',  glow: 'rgba(245,158,11,0.25)' },
}

export default function Sidebar() {
  const { role, username, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [time, setTime] = React.useState(new Date())

  React.useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const items = NAV_ITEMS[role] || []
  const meta  = ROLE_META[role] || { color: '#3B82F6', label: role, glow: 'rgba(59,130,246,0.25)' }
  const initial = username?.[0]?.toUpperCase() || '?'

  return (
    <aside className="frs-sidebar">
      {/* Top glow accent */}
      <div className="sidebar-top-glow" style={{ background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${meta.color}18, transparent)` }} />

      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-logo">
          <Waves size={18} color="#06B6D4" />
        </div>
        <div>
          <div className="brand-name">FRS</div>
          <div className="brand-sub">Flood Response System</div>
        </div>
        <div className="brand-live">
          <span className="live-dot-green" />
          <span>{time.toLocaleTimeString('en-IN', { hour12: false })}</span>
        </div>
      </div>

      {/* User chip */}
      <div className="sidebar-user" style={{ borderColor: `${meta.color}28`, background: `${meta.color}0d` }}>
        <div className="user-avatar" style={{ background: `${meta.color}22`, borderColor: `${meta.color}44`, color: meta.color, boxShadow: `0 0 12px ${meta.glow}` }}>
          {initial}
        </div>
        <div className="user-info">
          <div className="user-name">{username}</div>
          <div className="user-role" style={{ color: meta.color }}>{meta.label}</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {items.map(item => {
          const Icon = item.icon
          const active = location.pathname === item.path
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`nav-item${active ? ' active' : ''}`}
              style={active ? { '--item-color': meta.color, '--item-glow': meta.glow } : {}}
            >
              <span className="nav-icon" style={active ? { background: `${meta.color}22`, color: meta.color } : {}}>
                <Icon size={16} />
              </span>
              <span className="nav-label">{item.label}</span>
              {active && <ChevronRight size={14} className="nav-chevron" style={{ color: meta.color }} />}
            </button>
          )
        })}
      </nav>

      {/* Emergency quick contacts */}
      <div className="sidebar-emergency">
        <div className="nav-section-label" style={{ color: 'rgba(239,68,68,0.7)' }}>Emergency</div>
        <div className="emergency-nums">
          <a href="tel:108" className="e-num"><Phone size={11} />108 — Ambulance</a>
          <a href="tel:100" className="e-num"><Phone size={11} />100 — Police</a>
          <a href="tel:1070" className="e-num"><Phone size={11} />1070 — Control</a>
        </div>
      </div>

      {/* Logout */}
      <div className="sidebar-footer">
        <button className="logout-btn" onClick={() => { logout(); navigate('/login') }}>
          <LogOut size={15} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  )
}
