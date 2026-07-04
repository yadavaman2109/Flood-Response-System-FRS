import React from 'react'
import { AlertTriangle, Radio } from 'lucide-react'

const ALERTS = [
  'FLOOD RESCUE SYSTEM — EMERGENCY OPERATIONS ACTIVE',
  'REAL-TIME MONITORING ENABLED ACROSS ALL 128 DISTRICTS',
  'CRITICAL ZONES UNDER AI SURVEILLANCE',
  'NGO COORDINATION IN PROGRESS — 340+ TEAMS DEPLOYED',
  'REPORT FLOOD INCIDENTS IMMEDIATELY — DIAL 1070',
  'NDRF RAPID RESPONSE UNITS ON STANDBY',
]

export default function EmergencyTicker() {
  const text = ALERTS.join('    ·    ')
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0,
      zIndex: 9999,
      overflow: 'hidden',
      height: 28,
      display: 'flex',
      alignItems: 'center',
      background: 'linear-gradient(90deg, #7f1d1d, #991b1b, #7f1d1d)',
      borderBottom: '1px solid rgba(239,68,68,0.4)',
      boxShadow: '0 2px 16px rgba(239,68,68,0.25)',
    }}>
      {/* Fixed left label */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0 0.75rem',
        borderRight: '1px solid rgba(255,255,255,0.15)',
        flexShrink: 0,
        height: '100%',
        background: 'rgba(239,68,68,0.3)',
      }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#FCA5A5', animation: 'pulse 1.2s infinite', display: 'inline-block' }} />
        <Radio size={11} color="#FCA5A5" />
        <span style={{ fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.12em', color: '#FCA5A5', whiteSpace: 'nowrap' }}>
          EMERGENCY ALERT
        </span>
      </div>

      {/* Scrolling text */}
      <div style={{ overflow: 'hidden', flex: 1 }}>
        <div style={{
          display: 'inline-block',
          whiteSpace: 'nowrap',
          animation: 'ticker 35s linear infinite',
          fontSize: '0.65rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          color: 'rgba(254,202,202,0.9)',
          paddingLeft: '1rem',
        }}>
          {text}{'    ·    '}{text}
        </div>
      </div>
    </div>
  )
}
