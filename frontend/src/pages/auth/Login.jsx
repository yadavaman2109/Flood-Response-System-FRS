import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { authAPI } from '../../services/api'
import {
  Mail, Lock, Eye, EyeOff, AlertTriangle, Zap,
  Activity, Shield, Users, Navigation2, ChevronRight,
  Loader2
} from 'lucide-react'
import './login.css'

/* ─── AuthLayout — shared wrapper used by Register.jsx ─── */
export function AuthLayout({ children }) {
  return (
    <div className="login-root">
      <div className="login-bg" aria-hidden="true">
        <div className="bg-glow bg-glow-1" />
        <div className="bg-glow bg-glow-2" />
        <div className="bg-glow bg-glow-3" />
        <div className="grid-overlay" />
        <div className="lp-particles">
          {Array.from({ length: 20 }).map((_, i) => (
            <span key={i} className="lp-particle" style={{
              '--left': `${(i * 13 + 7) % 95}%`,
              '--delay': `${(i * 0.6) % 9}s`,
              '--dur': `${7 + (i % 5) * 1.5}s`,
              '--size': `${2 + (i % 4)}px`,
              '--color': i % 3 === 0 ? '#3B82F6' : i % 3 === 1 ? '#06B6D4' : 'rgba(139,92,246,0.8)',
            }} />
          ))}
        </div>
        <div className="wave-container">
          <div className="wave-abs">
            <svg viewBox="0 0 1440 80" preserveAspectRatio="none" style={{ width: '200%', height: 80, display: 'block', animation: 'lwave 7s linear infinite', opacity: 1 }}>
              <path d="M0,40 C240,80 480,0 720,40 C960,80 1200,0 1440,40 L1440,80 L0,80 Z" fill="rgba(59,130,246,0.07)" />
            </svg>
          </div>
        </div>
      </div>
      <div className="login-right" style={{ flex: 1 }}>
        <motion.div
          className="login-card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="card-top-line" />
          <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
            <Link to="/" className="frs-wordmark" style={{ fontSize: '1.2rem' }}>FRS</Link>
          </div>
          {children}
        </motion.div>
      </div>
    </div>
  )
}

/* ─── Animated background particles ─── */
function Particles() {
  return (
    <div className="lp-particles" aria-hidden="true">
      {Array.from({ length: 30 }).map((_, i) => (
        <span
          key={i}
          className="lp-particle"
          style={{
            '--left': `${(i * 13 + 7) % 95}%`,
            '--delay': `${(i * 0.6) % 9}s`,
            '--dur': `${7 + (i % 5) * 1.5}s`,
            '--size': `${2 + (i % 4)}px`,
            '--color': i % 3 === 0 ? '#3B82F6' : i % 3 === 1 ? '#06B6D4' : 'rgba(139,92,246,0.8)',
          }}
        />
      ))}
    </div>
  )
}

/* ─── Radar pulse rings ─── */
function RadarPulse({ x, y, color = '#3B82F6', delay = '0s' }) {
  return (
    <div className="radar-wrap" style={{ left: x, top: y }}>
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="radar-ring"
          style={{ '--rcolor': color, '--rdelay': `${parseFloat(delay) + i * 0.8}s` }}
        />
      ))}
      <div className="radar-dot" style={{ background: color }} />
    </div>
  )
}

/* ─── Animated wave ─── */
function Wave({ fill, delay, duration, opacity = 1 }) {
  return (
    <div className="wave-abs">
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none"
        style={{ width: '200%', height: 80, display: 'block', animation: `lwave ${duration} linear infinite`, animationDelay: delay, opacity }}>
        <path d="M0,40 C240,80 480,0 720,40 C960,80 1200,0 1440,40 L1440,80 L0,80 Z" fill={fill} />
      </svg>
    </div>
  )
}

/* ─── Left panel stat badge ─── */
function StatBadge({ icon: Icon, label, value, color, delay }) {
  return (
    <motion.div
      className="stat-badge"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.6 }}
      style={{ borderColor: color + '33' }}
    >
      <div className="stat-badge-icon" style={{ background: color + '22', color }}>
        <Icon size={15} />
      </div>
      <div>
        <div className="stat-badge-val">{value}</div>
        <div className="stat-badge-label">{label}</div>
      </div>
    </motion.div>
  )
}

/* ─── Main Login Component ─── */
export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState(null)

  const { login } = useAuth()
  const navigate = useNavigate()

  function parseJwt(token) {
    try { return JSON.parse(atob(token.split('.')[1])) } catch { return null }
  }

  const ROLE_PATHS = {
    ADMIN: '/admin/dashboard',
    DONOR: '/donor/dashboard',
    NGO: '/ngo/dashboard',
    VICTIM: '/victim/dashboard',
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await authAPI.login(form)
      const token = res.data
      login(token)
      const payload = parseJwt(token)
      navigate(ROLE_PATHS[payload?.role] || '/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-root">
      {/* ── Background ── */}
      <div className="login-bg" aria-hidden="true">
        <div className="bg-glow bg-glow-1" />
        <div className="bg-glow bg-glow-2" />
        <div className="bg-glow bg-glow-3" />
        <div className="grid-overlay" />
        <Particles />

        {/* Radar pulses */}
        <RadarPulse x="18%" y="30%" color="#3B82F6" delay="0s" />
        <RadarPulse x="35%" y="55%" color="#06B6D4" delay="1.2s" />
        <RadarPulse x="10%" y="65%" color="#EF4444" delay="2.1s" />
        <RadarPulse x="42%" y="22%" color="#3B82F6" delay="0.7s" />

        {/* Waves at bottom */}
        <div className="wave-container">
          <Wave fill="rgba(59,130,246,0.07)" duration="7s" delay="0s" opacity={1} />
          <Wave fill="rgba(6,182,212,0.05)" duration="10s" delay="-3s" opacity={0.8} />
          <Wave fill="rgba(5,8,22,0.9)" duration="14s" delay="-6s" opacity={1} />
        </div>
      </div>

      {/* ── Left Panel ── */}
      <div className="login-left">
        {/* FRS logo top-left */}
        <motion.div
          className="login-logo"
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Link to="/" className="frs-wordmark">FRS</Link>
        </motion.div>

        {/* Hero copy */}
        <div className="left-body">
          {/* Badge */}
          <motion.div
            className="left-badge"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <span className="left-badge-dot" />
            <Zap size={12} color="#93C5FD" />
            Saving Lives Through Smart Flood Intelligence
          </motion.div>

          {/* Heading */}
          <motion.h1
            className="left-h1"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.7 }}
          >
            Smart Flood<br />
            <span className="left-h1-accent">Response System</span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            className="left-sub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            Real-time flood monitoring, rescue coordination, and emergency resource allocation.
          </motion.p>

          {/* Stat badges */}
          <div className="stat-badges">
            <StatBadge icon={Activity} label="Live Alerts Active" value="24/7" color="#3B82F6" delay={0.65} />
            <StatBadge icon={Users} label="Rescue Teams Online" value="340+" color="#10B981" delay={0.78} />
            <StatBadge icon={Shield} label="Districts Covered" value="128" color="#8B5CF6" delay={0.91} />
            <StatBadge icon={Navigation2} label="Alert Accuracy" value="98%" color="#06B6D4" delay={1.04} />
          </div>

          {/* Mini live dashboard card */}
          <motion.div
            className="mini-dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15, duration: 0.6 }}
          >
            <div className="mini-dashboard-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity size={14} color="#3B82F6" />
                <span style={{ fontWeight: 700, fontSize: '0.8rem' }}>Live Flood Level — Ganga Barrage</span>
              </div>
              <div className="live-chip">
                <span className="live-chip-dot" />LIVE
              </div>
            </div>
            {/* Sparkline */}
            <svg viewBox="0 0 300 60" preserveAspectRatio="none" style={{ width: '100%', height: 60 }}>
              <defs>
                <linearGradient id="spark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[10, 20, 30, 40].map(y => (
                <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
              ))}
              <path d="M0,45 C30,42 60,38 90,35 C120,32 150,40 180,30 C210,20 240,15 270,10 L300,8 L300,60 L0,60 Z"
                fill="url(#spark)" />
              <path d="M0,45 C30,42 60,38 90,35 C120,32 150,40 180,30 C210,20 240,15 270,10 L300,8"
                fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
              <circle cx="300" cy="8" r="4" fill="#06B6D4" />
              <circle cx="300" cy="8" r="8" fill="none" stroke="#06B6D4" strokeWidth="1" opacity="0.5" />
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.25rem' }}>
              <span>24hrs ago</span>
              <span style={{ color: '#FCA5A5', fontWeight: 700 }}>⚠ 8.2m — HIGH</span>
              <span>Now</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Right Panel — Login Card ── */}
      <div className="login-right">
        <motion.div
          className="login-card"
          initial={{ opacity: 0, x: 40, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Card top accent line */}
          <div className="card-top-line" />

          {/* Card header */}
          <div className="card-header">
            <div className="card-logo">
              <Shield size={22} color="#3B82F6" />
            </div>
            <h2 className="card-title">Welcome Back to FRS</h2>
            <p className="card-sub">Access real-time flood monitoring and emergency response systems.</p>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                className="login-error"
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: '1rem' }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.25 }}
              >
                <AlertTriangle size={14} />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="login-form">
            {/* Email */}
            <div className={`lf-group${focused === 'email' ? ' focused' : ''}`}>
              <label className="lf-label">Email / Username</label>
              <div className="lf-input-wrap">
                <Mail size={16} className="lf-icon" />
                <input
                  id="login-email"
                  type="text"
                  className="lf-input"
                  placeholder="operator@frs.gov.in"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password */}
            <div className={`lf-group${focused === 'pass' ? ' focused' : ''}`}>
              <label className="lf-label">Password</label>
              <div className="lf-input-wrap">
                <Lock size={16} className="lf-icon" />
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className="lf-input"
                  placeholder="••••••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  onFocus={() => setFocused('pass')}
                  onBlur={() => setFocused(null)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="lf-eye"
                  onClick={() => setShowPass(s => !s)}
                  tabIndex={-1}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div className="lf-row">
              <label className="lf-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                  className="lf-checkbox"
                />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="lf-forgot">Forgot password?</Link>
            </div>

            {/* Login button */}
            <motion.button
              type="submit"
              id="login-submit-btn"
              className="btn-login"
              disabled={loading}
              whileHover={!loading ? { scale: 1.02 } : {}}
              whileTap={!loading ? { scale: 0.98 } : {}}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="spin-icon" />
                  Signing in…
                </>
              ) : (
                <>
                  <Shield size={16} />
                  Login to FRS
                  <ChevronRight size={16} style={{ marginLeft: 'auto' }} />
                </>
              )}
            </motion.button>

            {/* Divider */}
            <div className="lf-divider">
              <span>or</span>
            </div>

            {/* Google button */}
            <button type="button" className="btn-google">
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C33.8 6.5 29.2 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.4-7.7 19.4-20 0-1.4-.1-2.7-.3-4z"/>
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 16 19 13 24 13c3 0 5.7 1.1 7.8 2.9l5.7-5.7C33.8 6.5 29.2 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
                <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.3 35.3 26.8 36 24 36c-5.3 0-9.6-2.9-11.3-7H6.3C9.7 35.6 16.3 44 24 44z"/>
                <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.2-2.3 4.1-4.1 5.5l6.2 5.2C40.5 35.6 44 30.3 44 24c0-1.4-.1-2.7-.4-4z"/>
              </svg>
              Continue with Google
            </button>
          </form>

          {/* Footer links */}
          <div className="card-footer">
            <span>New to FRS?</span>
            <Link to="/register" className="card-footer-link">
              Create an account <ChevronRight size={12} />
            </Link>
          </div>

          {/* Emergency notice */}
          <div className="emergency-notice">
            <AlertTriangle size={13} color="#FCA5A5" />
            <span>For life-threatening emergencies call <strong>108</strong> or <strong>1070</strong> immediately.</span>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
