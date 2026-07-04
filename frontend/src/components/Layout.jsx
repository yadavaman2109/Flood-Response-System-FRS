import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import Sidebar from './Sidebar'
import EmergencyTicker from './EmergencyTicker'
import {
  Search, Bell, Cloud, Wifi, Menu, X,
  AlertTriangle, ChevronDown, User
} from 'lucide-react'
import './layout.css'

const PAGE_TITLES = {
  '/admin/dashboard':    { title: 'Command Center',      eye: 'Admin Panel' },
  '/admin/reports':      { title: 'Flood Reports',       eye: 'Admin · Reports' },
  '/admin/ngo-requests': { title: 'NGO Aid Requests',    eye: 'Admin · NGO' },
  '/admin/donations':    { title: 'All Donations',       eye: 'Admin · Finance' },
  '/admin/heatmap':      { title: 'Severity Heatmap',    eye: 'Admin · Intelligence' },
  '/donor/dashboard':    { title: 'Donor Overview',      eye: 'Donor Portal' },
  '/donor/requests':     { title: 'Aid Requests',        eye: 'Donor · Browse' },
  '/donor/my-donations': { title: 'My Donations',        eye: 'Donor · History' },
  '/donor/heatmap':      { title: 'Danger Zone Map',     eye: 'Donor · Intelligence' },
  '/ngo/dashboard':      { title: 'NGO Operations',      eye: 'NGO Portal' },
  '/ngo/create-request': { title: 'New Aid Request',     eye: 'NGO · Create' },
  '/ngo/my-requests':    { title: 'My Requests',         eye: 'NGO · History' },
  '/ngo/donations':      { title: 'Incoming Donations',  eye: 'NGO · Finance' },
  '/ngo/heatmap':        { title: 'Danger Zone Map',     eye: 'NGO · Intelligence' },
  '/victim/dashboard':   { title: 'Safety Dashboard',    eye: 'Victim Portal' },
  '/victim/report':      { title: 'Report Flood Incident', eye: 'Emergency Report' },
  '/victim/my-reports':  { title: 'My Flood Reports',    eye: 'My History' },
  '/victim/heatmap':     { title: 'Danger Zone Map',     eye: 'Live Intelligence' },
}

const ROLE_COLORS = {
  ADMIN:  '#EF4444',
  DONOR:  '#3B82F6',
  NGO:    '#8B5CF6',
  VICTIM: '#F59E0B',
}

export default function Layout({ children }) {
  const location = useLocation()
  const { role, username } = useAuth()
  const [time, setTime] = useState(new Date())
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifications] = useState(3)

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const meta  = PAGE_TITLES[location.pathname] || { title: 'Dashboard', eye: 'FRS' }
  const rColor = ROLE_COLORS[role] || '#3B82F6'

  return (
    <>
      <EmergencyTicker />
      <div className="frs-shell" style={{ paddingTop: 28 }}>

        {/* Sidebar */}
        <Sidebar />

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              className="mobile-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Main content */}
        <div className="frs-main">

          {/* ── Top Navbar ── */}
          <header className="frs-topnav">
            {/* Left: page title */}
            <div className="topnav-left">
              <button className="mobile-menu-btn" onClick={() => setSidebarOpen(o => !o)}>
                <Menu size={20} />
              </button>
              <div>
                <div className="topnav-eyebrow" style={{ color: rColor }}>{meta.eye}</div>
                <div className="topnav-title">{meta.title}</div>
              </div>
            </div>

            {/* Center: search */}
            <div className="topnav-search">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                placeholder="Search incidents, reports, zones…"
                className="search-input"
                id="dashboard-search"
              />
            </div>

            {/* Right: status + profile */}
            <div className="topnav-right">
              {/* System status */}
              <div className="sys-status">
                <Wifi size={13} color="#34D399" />
                <span>System Online</span>
              </div>

              {/* Time */}
              <div className="topnav-time">
                {time.toLocaleTimeString('en-IN', { hour12: false })}
              </div>

              {/* Weather pill */}
              <div className="weather-pill">
                <Cloud size={13} color="#06B6D4" />
                <span>Heavy Rain</span>
              </div>

              {/* Alert bell */}
              <button className="icon-btn notif-btn" id="notif-btn" aria-label="Notifications">
                <Bell size={17} />
                {notifications > 0 && (
                  <span className="notif-badge">{notifications}</span>
                )}
              </button>

              {/* Profile chip */}
              <div className="profile-chip">
                <div className="profile-avatar" style={{ background: `${rColor}22`, borderColor: `${rColor}44`, color: rColor }}>
                  {username?.[0]?.toUpperCase() || <User size={14} />}
                </div>
                <span className="profile-name">{username}</span>
                <ChevronDown size={13} style={{ color: 'rgba(255,255,255,0.3)' }} />
              </div>
            </div>
          </header>

          {/* ── Page Body ── */}
          <motion.main
            className="frs-content"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            key={location.pathname}
          >
            {/* Background glows */}
            <div className="content-glow content-glow-1" />
            <div className="content-glow content-glow-2" />
            <div className="content-grid" aria-hidden="true" />

            <div className="content-inner">
              {children}
            </div>
          </motion.main>
        </div>
      </div>
    </>
  )
}
