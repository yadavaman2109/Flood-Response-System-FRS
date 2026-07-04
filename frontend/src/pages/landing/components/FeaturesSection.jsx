import React from 'react'
import { motion } from 'framer-motion'
import { CloudRain, Bell, Users, Package, Navigation2, Cpu } from 'lucide-react'

const features = [
  {
    icon: CloudRain,
    title: 'Flood Prediction',
    desc: 'AI-driven hydrological models predict flood zones up to 72 hours in advance using real-time sensor data.',
    color: '#3B82F6',
    bg: 'rgba(59,130,246,0.12)',
  },
  {
    icon: Bell,
    title: 'Live Alert System',
    desc: 'Instant SMS, push, and siren alerts broadcast to residents in affected areas with evacuation routes.',
    color: '#06B6D4',
    bg: 'rgba(6,182,212,0.12)',
  },
  {
    icon: Users,
    title: 'Rescue Team Allocation',
    desc: 'Smart dispatch engine assigns nearest available rescue teams based on severity and accessibility.',
    color: '#8B5CF6',
    bg: 'rgba(139,92,246,0.12)',
  },
  {
    icon: Package,
    title: 'Resource Tracking',
    desc: 'Live inventory of food, medicine, boats, and personnel across all relief camps and depots.',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.12)',
  },
  {
    icon: Navigation2,
    title: 'Safe Route Navigation',
    desc: 'Dynamic routing engine identifies passable roads and safe evacuation corridors in real-time.',
    color: '#10B981',
    bg: 'rgba(16,185,129,0.12)',
  },
  {
    icon: Cpu,
    title: 'AI Command Center',
    desc: 'Unified situational dashboard for administrators to coordinate multi-agency response operations.',
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.12)',
  },
]

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.55, ease: 'easeOut' },
  }),
}

export default function FeaturesSection() {
  return (
    <section id="features" className="lp-section">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
      >
        <div className="section-label">Platform Features</div>
        <h2 className="section-h2">Built for Critical Moments</h2>
        <p className="section-sub">Every tool engineered for speed, accuracy, and reliability when seconds determine lives.</p>
      </motion.div>

      <div className="features-grid">
        {features.map((f, i) => {
          const Icon = f.icon
          return (
            <motion.div
              key={f.title}
              className="glass-card feature-card"
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={cardVariants}
              whileHover={{ scale: 1.02 }}
            >
              <div
                className="feature-icon-wrap"
                style={{ background: f.bg }}
              >
                <Icon size={24} color={f.color} />
                <div style={{
                  position: 'absolute', inset: -4,
                  borderRadius: 16,
                  background: f.bg,
                  filter: 'blur(12px)',
                  zIndex: -1,
                  opacity: 0.6,
                }} />
              </div>
              <div className="feature-title">{f.title}</div>
              <p className="feature-desc">{f.desc}</p>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
