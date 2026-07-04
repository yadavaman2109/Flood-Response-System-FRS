import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp } from 'lucide-react'

function useCounter(target, duration = 1500) {
  const [count, setCount] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    if (target == null || started.current) return
    started.current = true
    let startTime = null
    const step = (ts) => {
      if (!startTime) startTime = ts
      const progress = Math.min((ts - startTime) / duration, 1)
      setCount(Math.floor(progress * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration])

  return count
}

export default function StatCard({ label, value, icon, color = '#3B82F6', sublabel }) {
  const numericValue = typeof value === 'number' ? value : null
  const animatedVal  = useCounter(numericValue)

  return (
    <motion.div
      className="card stat-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      whileHover={{ scale: 1.02, y: -2 }}
      style={{ position: 'relative', overflow: 'hidden', minHeight: 120 }}
    >
      {/* Glow bleed from bottom-left */}
      <div style={{
        position: 'absolute', bottom: -20, left: -20,
        width: 100, height: 100,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color}22 0%, transparent 70%)`,
        pointerEvents: 'none',
      }} />

      <div className="stat-card__inner">
        <div>
          <div className="stat-card__label">{label}</div>
          <div className="stat-card__value" style={{ color }}>
            {value == null
              ? <span className="spinner" />
              : numericValue !== null
                ? animatedVal
                : value
            }
          </div>
          {sublabel && (
            <div className="stat-card__sublabel" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <TrendingUp size={10} color={color} />
              {sublabel}
            </div>
          )}
        </div>

        <div className="stat-card__icon" style={{
          color,
          background: `${color}14`,
          border: `1px solid ${color}28`,
          fontSize: '1.3rem',
          boxShadow: `0 0 16px ${color}22`,
        }}>
          {icon}
        </div>
      </div>

      {/* Bottom accent line */}
      <div style={{
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        height: 2,
        background: `linear-gradient(90deg, ${color}, transparent)`,
        opacity: 0.5,
        borderRadius: '0 0 14px 14px',
      }} />
    </motion.div>
  )
}
