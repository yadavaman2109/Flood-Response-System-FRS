import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Waves, Users, Home, Cloud, TrendingUp, AlertCircle } from 'lucide-react'

function useCounter(target, dur = 1800, go = false) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!go) return
    let t0 = null
    const tick = (ts) => {
      if (!t0) t0 = ts
      const p = Math.min((ts - t0) / dur, 1)
      setV(Math.floor(p * target))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [go, target, dur])
  return v
}

const cards = [
  {
    label: 'Flood Severity Index',
    icon: Waves,
    color: '#3B82F6',
    barColor: 'linear-gradient(90deg,#3B82F6,#06B6D4)',
    barPct: 72,
    status: 'HIGH',
    statusColor: '#F59E0B',
    value: 7.2,
    unit: '/10',
    sub: 'Updated 2 min ago',
  },
  {
    label: 'Active Rescue Teams',
    icon: Users,
    color: '#10B981',
    barColor: 'linear-gradient(90deg,#10B981,#34D399)',
    barPct: 85,
    status: 'DEPLOYED',
    statusColor: '#34D399',
    value: 28,
    unit: ' teams',
    sub: '4 on standby',
  },
  {
    label: 'Shelter Availability',
    icon: Home,
    color: '#8B5CF6',
    barColor: 'linear-gradient(90deg,#8B5CF6,#A78BFA)',
    barPct: 43,
    status: 'LIMITED',
    statusColor: '#EF4444',
    value: 43,
    unit: '%',
    sub: '2,180 / 5,000 beds',
  },
  {
    label: 'Weather Condition',
    icon: Cloud,
    color: '#06B6D4',
    barColor: 'linear-gradient(90deg,#06B6D4,#67E8F9)',
    barPct: 61,
    status: 'ALERT',
    statusColor: '#F59E0B',
    value: 61,
    unit: 'mm/hr',
    sub: 'Heavy rainfall expected',
  },
]

function DashCard({ card, go }) {
  const Icon = card.icon
  const val = useCounter(typeof card.value === 'number' ? Math.round(card.value * 10) : card.value, 1800, go)
  const barRef = useRef(null)

  useEffect(() => {
    if (!go || !barRef.current) return
    const t = setTimeout(() => {
      if (barRef.current) barRef.current.style.width = card.barPct + '%'
    }, 400)
    return () => clearTimeout(t)
  }, [go, card.barPct])

  return (
    <motion.div
      className="glass-card dash-card"
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.55 }}
      whileHover={{ scale: 1.02 }}
    >
      <div className="dash-glow-bar" style={{ background: card.barColor }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <div className="dash-card-label">{card.label}</div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.35rem',
          background: card.statusColor + '22',
          border: `1px solid ${card.statusColor}55`,
          borderRadius: 999,
          padding: '0.2rem 0.6rem',
          fontSize: '0.65rem',
          fontWeight: 700,
          color: card.statusColor,
          letterSpacing: '0.06em',
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: card.statusColor, display: 'inline-block', animation: 'pulse 1.5s infinite' }} />
          {card.status}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem' }}>
        <div className="dash-card-val" style={{ color: card.color }}>
          {card.value % 1 !== 0 ? (val / 10).toFixed(1) : val}
        </div>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', marginBottom: '0.4rem' }}>{card.unit}</div>
        <div style={{ marginLeft: 'auto' }}>
          <Icon size={28} color={card.color} style={{ opacity: 0.7 }} />
        </div>
      </div>

      <div className="dash-card-sub">{card.sub}</div>

      <div className="progress-track">
        <div ref={barRef} className="progress-fill" style={{ background: card.barColor, width: '0%' }} />
      </div>
    </motion.div>
  )
}

export default function DashboardPreview() {
  const [go, setGo] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setGo(true) }, { threshold: 0.2 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section id="dashboard" className="lp-section dashboard-bg" ref={ref}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
      >
        <div className="section-label">Live Dashboard</div>
        <h2 className="section-h2">Situational Awareness<br />at a Glance</h2>
        <p className="section-sub">Real-time data streams from sensors, teams, and shelters consolidated into one command view.</p>
      </motion.div>

      <div className="dashboard-grid">
        {cards.map((c) => (
          <DashCard key={c.label} card={c} go={go} />
        ))}
      </div>

      {/* Fake mini chart decoration */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.3 }}
        style={{ marginTop: '2rem' }}
      >
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TrendingUp size={16} color="#3B82F6" />
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Flood Level Trend — Last 24hrs</span>
              </div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', marginTop: '0.2rem' }}>
                Station: Ganga Barrage · Avg 5.8m · Peak 8.2m
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: '#34D399', fontWeight: 600 }}>
              <AlertCircle size={13} />
              LIVE
            </div>
          </div>
          {/* SVG bar chart */}
          <svg viewBox="0 0 800 120" preserveAspectRatio="none" style={{ width: '100%', height: 120 }}>
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Grid lines */}
            {[20,50,80,110].map(y => (
              <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            ))}
            {/* Area path */}
            <path
              d="M0,90 C50,85 100,75 150,70 C200,65 250,80 300,72 C350,64 400,50 450,42 C500,34 550,28 600,20 C650,12 700,18 750,24 L800,28 L800,120 L0,120 Z"
              fill="url(#chartGrad)"
            />
            {/* Line */}
            <path
              d="M0,90 C50,85 100,75 150,70 C200,65 250,80 300,72 C350,64 400,50 450,42 C500,34 550,28 600,20 C650,12 700,18 750,24 L800,28"
              fill="none"
              stroke="#3B82F6"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Peak dot */}
            <circle cx="600" cy="20" r="5" fill="#06B6D4" />
            <circle cx="600" cy="20" r="9" fill="none" stroke="#06B6D4" strokeWidth="1.5" opacity="0.5" />
          </svg>
        </div>
      </motion.div>
    </section>
  )
}
