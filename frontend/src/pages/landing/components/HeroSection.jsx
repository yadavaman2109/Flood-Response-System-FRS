import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, AlertTriangle, Activity, Shield } from 'lucide-react'

function useCounter(target, duration = 2000, start = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime = null
    const step = (ts) => {
      if (!startTime) startTime = ts
      const progress = Math.min((ts - startTime) / duration, 1)
      setCount(Math.floor(progress * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [start, target, duration])
  return count
}

const WaveSVG = ({ opacity = 1, delay = '0s', duration = '6s', fill }) => (
  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, overflow: 'hidden', lineHeight: 0 }}>
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" style={{ width: '200%', height: 80, display: 'block', animation: `wave-move ${duration} linear infinite`, animationDelay: delay, opacity }}>
      <path d={`M0,40 C240,80 480,0 720,40 C960,80 1200,0 1440,40 L1440,80 L0,80 Z`} fill={fill} />
    </svg>
  </div>
)

export default function HeroSection() {
  const [started, setStarted] = useState(false)
  const ref = useRef(null)
  const rescued = useCounter(12500, 2200, started)
  const alerts = useCounter(98, 1800, started)
  const teams = useCounter(340, 2000, started)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true) }, { threshold: 0.3 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section id="hero" className="lp-hero" ref={ref}>
      {/* Lighting glows */}
      <div className="hero-glow-1" />
      <div className="hero-glow-2" />
      <div className="hero-glow-3" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        style={{ position: 'relative', zIndex: 1 }}
      >
        {/* Badge */}
        <motion.div
          className="hero-badge"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <span className="hero-badge-dot" />
          <Zap size={13} color="#93C5FD" />
          Saving Lives Through Smart Flood Intelligence
        </motion.div>

        {/* Heading */}
        <motion.h1
          className="hero-h1"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.7 }}
        >
          Smart Flood<br />Response System
        </motion.h1>

        {/* Sub */}
        <motion.p
          className="hero-sub"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          Real-time flood monitoring, rescue coordination, and emergency resource allocation powered by AI.
        </motion.p>

        {/* Buttons */}
        <motion.div
          className="hero-btns"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.6 }}
        >
          <Link to="/login" className="btn-hero-primary">
            <Activity size={17} />
            View Live Dashboard
          </Link>
          <Link to="/register" className="btn-hero-secondary">
            <AlertTriangle size={17} />
            Report Emergency
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="hero-stats"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.7 }}
        >
          <div className="hero-stat">
            <div className="hero-stat-val">{rescued.toLocaleString()}+</div>
            <div className="hero-stat-label">People Rescued</div>
          </div>
          <div className="hero-stat" style={{ borderLeft: '1px solid rgba(59,130,246,0.2)', paddingLeft: '3rem' }}>
            <div className="hero-stat-val">{alerts}%</div>
            <div className="hero-stat-label">Alert Accuracy</div>
          </div>
          <div className="hero-stat" style={{ borderLeft: '1px solid rgba(59,130,246,0.2)', paddingLeft: '3rem' }}>
            <div className="hero-stat-val">{teams}+</div>
            <div className="hero-stat-label">Rescue Teams</div>
          </div>
        </motion.div>
      </motion.div>

      {/* Animated Waves */}
      <div className="wave-wrapper">
        <WaveSVG fill="rgba(59,130,246,0.08)" duration="7s" delay="0s" opacity={1} />
        <WaveSVG fill="rgba(6,182,212,0.06)" duration="10s" delay="-3s" opacity={0.8} />
        <WaveSVG fill="rgba(5,8,22,0.9)" duration="13s" delay="-6s" opacity={1} />
      </div>
    </section>
  )
}
