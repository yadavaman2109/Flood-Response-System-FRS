import React from 'react'
import { motion } from 'framer-motion'
import { Shield, Ambulance, Radio, PhoneCall } from 'lucide-react'

const services = [
  {
    icon: Shield,
    title: 'NDRF',
    subtitle: 'National Disaster Response Force',
    number: '011-24363260',
    shortNum: '011-2436',
    description: 'Specialized force for disaster response and rescue operations across flood zones.',
  },
  {
    icon: Ambulance,
    title: 'Ambulance',
    subtitle: 'Emergency Medical Services',
    number: '108',
    shortNum: '108',
    description: '24/7 emergency ambulance dispatch for medical rescue during flood emergencies.',
  },
  {
    icon: Radio,
    title: 'Police',
    subtitle: 'Law Enforcement & Public Safety',
    number: '100',
    shortNum: '100',
    description: 'Law enforcement support for evacuation, crowd control, and disaster management.',
  },
  {
    icon: PhoneCall,
    title: 'Control Room',
    subtitle: 'District Emergency Control',
    number: '1070',
    shortNum: '1070',
    description: 'State disaster management authority — central coordination for all relief operations.',
  },
]

export default function EmergencySection() {
  return (
    <section id="emergency" className="lp-section emergency-bg">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
      >
        <div className="section-label" style={{ color: '#FCA5A5' }}>
          <span style={{ background: '#EF4444' }} />
          Emergency Services
        </div>
        <h2 className="section-h2">One Tap Away from Help</h2>
        <p className="section-sub">Direct lines to critical emergency services. Available 24 × 7 during flood situations.</p>
      </motion.div>

      <div className="emergency-grid">
        {services.map((s, i) => {
          const Icon = s.icon
          return (
            <motion.div
              key={s.title}
              className="glass-card emergency-card"
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.03 }}
            >
              <div className="emergency-icon-ring">
                <Icon size={28} color="#FCA5A5" />
              </div>
              <div className="emergency-title">{s.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.6rem' }}>{s.subtitle}</div>
              <div className="emergency-number">{s.shortNum}</div>
              <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.65, marginBottom: '1.25rem' }}>
                {s.description}
              </p>
              <a href={`tel:${s.number}`} className="call-btn">
                <PhoneCall size={13} />
                Call Now
              </a>
            </motion.div>
          )
        })}
      </div>

      {/* Alert banner */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5, duration: 0.6 }}
        style={{
          marginTop: '2.5rem',
          padding: '1.25rem 1.75rem',
          borderRadius: 14,
          background: 'rgba(239,68,68,0.07)',
          border: '1px solid rgba(239,68,68,0.25)',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444', display: 'inline-block', animation: 'pulse 1.2s infinite' }} />
          <span style={{ fontWeight: 700, fontSize: '0.82rem', color: '#FCA5A5', letterSpacing: '0.06em' }}>ACTIVE ALERT</span>
        </div>
        <p style={{ fontSize: '0.87rem', color: 'rgba(255,255,255,0.65)', flex: 1 }}>
          Red alert issued for riverside districts. All residents in low-lying areas are advised to evacuate immediately. Contact your District Control Room for assistance.
        </p>
      </motion.div>
    </section>
  )
}
