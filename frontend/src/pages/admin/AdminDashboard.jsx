import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Layout from '../../components/Layout'
import StatCard from '../../components/StatCard'
import { adminAPI } from '../../services/api'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'
import {
  Waves, AlertTriangle, Heart, MapPin,
  TrendingUp, Activity, Users, Phone,
  ShieldAlert, Package, Navigation2
} from 'lucide-react'

/* ─── Sparkline data (demo – reflects live data totals) ─── */
function buildChartData(reports) {
  if (!reports?.length) return []
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return days.map((d, i) => ({
    day: d,
    reports: Math.max(0, (reports.length - 6 + i) * 1 + Math.floor(Math.random() * 3)),
    severity: Math.round(3 + Math.random() * 5),
  }))
}

/* ─── Custom Tooltip ─── */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(5,8,22,0.95)',
      border: '1px solid rgba(59,130,246,0.3)',
      borderRadius: 10,
      padding: '0.6rem 0.9rem',
      boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      fontSize: '0.78rem',
    }}>
      <div style={{ fontWeight: 700, color: '#fff', marginBottom: '0.3rem' }}>{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  )
}

/* ─── Incident row ─── */
function IncidentRow({ report, index }) {
  const sc = report.severityScore
  const color = sc >= 8 ? '#EF4444' : sc >= 5 ? '#F59E0B' : '#10B981'
  const label = sc >= 8 ? 'CRITICAL' : sc >= 5 ? 'HIGH' : 'LOW'
  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
      style={{
        padding: '0.7rem 0.9rem',
        background: 'rgba(255,255,255,0.025)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderLeft: `3px solid ${color}`,
        borderRadius: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: '0.87rem', color: '#fff', marginBottom: '0.1rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {report.title}
        </div>
        <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)' }}>
          ID #{report._id?.slice(-6)} · Severity {sc}/10
        </div>
      </div>
      <span style={{
        padding: '0.2rem 0.55rem',
        borderRadius: 999,
        fontSize: '0.62rem',
        fontWeight: 800,
        letterSpacing: '0.06em',
        background: `${color}18`,
        border: `1px solid ${color}44`,
        color,
        flexShrink: 0,
      }}>
        {label}
      </span>
    </motion.div>
  )
}

/* ─── Donation bar ─── */
function DonationBar({ label, count, total, color }) {
  const pct = total ? Math.round((count / total) * 100) : 0
  return (
    <div style={{ marginBottom: '1.1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.4rem' }}>
        <span style={{ color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>{label}</span>
        <span style={{ color, fontWeight: 700 }}>{count} <span style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 400 }}>({pct}%)</span></span>
      </div>
      <div style={{ height: 5, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
          style={{ height: '100%', borderRadius: 999, background: color, boxShadow: `0 0 8px ${color}66` }}
        />
      </div>
    </div>
  )
}

/* ─── Resource mini card ─── */
function ResourceCard({ icon: Icon, label, value, max, color }) {
  const pct = max ? Math.round((value / max) * 100) : 50
  return (
    <div style={{
      padding: '1rem',
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 12,
      transition: 'all 0.2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = `${color}44`; e.currentTarget.style.boxShadow = `0 0 16px ${color}15` }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.boxShadow = 'none' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
        <Icon size={14} color={color} />
        <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
      </div>
      <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.4rem', fontWeight: 900, color, marginBottom: '0.5rem' }}>{value}</div>
      <div style={{ height: 3, borderRadius: 999, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 999 }} />
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [reports,   setReports]   = useState(null)
  const [ngoReqs,   setNgoReqs]   = useState(null)
  const [donations, setDonations] = useState(null)
  const [heatmap,   setHeatmap]   = useState(null)

  useEffect(() => {
    adminAPI.reports().then(r   => setReports(r.data)).catch(() => setReports([]))
    adminAPI.ngoRequests().then(r => setNgoReqs(r.data)).catch(() => setNgoReqs([]))
    adminAPI.donations().then(r => setDonations(r.data)).catch(() => setDonations([]))
    adminAPI.heatmap().then(r   => setHeatmap(r.data)).catch(() => setHeatmap([]))
  }, [])

  const criticalZones    = heatmap?.filter(h => h.riskLevel === 'CRITICAL').length ?? 0
  const statusColors     = { PENDING: '#F59E0B', ACCEPTED: '#3B82F6', DELIVERED: '#10B981' }
  const chartData        = buildChartData(reports)

  return (
    <Layout>
      {/* ── Critical Alert Banner ── */}
      {criticalZones > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderLeft: '4px solid #EF4444',
            padding: '0.85rem 1.1rem', borderRadius: 12, marginBottom: '1.5rem',
          }}
        >
          <AlertTriangle size={18} color="#FCA5A5" />
          <span style={{ fontSize: '0.87rem', fontWeight: 600, color: '#FCA5A5' }}>
            {criticalZones} critical zone{criticalZones > 1 ? 's' : ''} require immediate attention — Deploy rescue teams immediately
          </span>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.65rem', color: '#EF4444', fontWeight: 700 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#EF4444', animation: 'pulse 1.2s infinite', display: 'inline-block' }} />
            LIVE
          </span>
        </motion.div>
      )}

      {/* ── Stat Cards ── */}
      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <StatCard label="Flood Reports"  value={reports?.length}   icon={<Waves size={20} />}       color="#3B82F6"  sublabel="Total incidents" />
        <StatCard label="NGO Requests"   value={ngoReqs?.length}   icon={<Package size={20} />}     color="#F59E0B"  sublabel="Active requests" />
        <StatCard label="Donations"      value={donations?.length} icon={<Heart size={20} />}       color="#8B5CF6"  sublabel="Total tracked" />
        <StatCard label="Critical Zones" value={criticalZones}     icon={<ShieldAlert size={20} />} color="#EF4444"  sublabel="Heatmap critical" />
      </div>

      {/* ── Hero Chart + Incidents ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {/* Analytics chart */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity size={16} color="#3B82F6" />
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Flood Intelligence Overview</span>
              </div>
              <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem', marginTop: '0.2rem' }}>
                Report trend · Severity index · Last 7 days
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.65rem', fontWeight: 700, color: '#34D399', background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)', borderRadius: 999, padding: '0.25rem 0.65rem' }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#34D399', animation: 'pulse 1.5s infinite', display: 'inline-block' }} />
              LIVE DATA
            </div>
          </div>

          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="reportsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="severityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#06B6D4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="reports"  name="Reports"  stroke="#3B82F6" strokeWidth={2} fill="url(#reportsGrad)"  dot={{ r: 3, fill: '#3B82F6', strokeWidth: 0 }} activeDot={{ r: 5, fill: '#3B82F6', boxShadow: '0 0 8px #3B82F6' }} />
                <Area type="monotone" dataKey="severity" name="Severity" stroke="#06B6D4" strokeWidth={2} fill="url(#severityGrad)" dot={{ r: 3, fill: '#06B6D4', strokeWidth: 0 }} activeDot={{ r: 5, fill: '#06B6D4' }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.85rem' }}>
              Loading chart data…
            </div>
          )}
        </div>

        {/* Live Incidents Panel */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={15} color="#EF4444" />
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Live Incidents</span>
            </div>
            <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)' }}>
              {reports?.length ?? '–'} total
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, overflowY: 'auto', maxHeight: 260 }}>
            {reports === null ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}><span className="spinner" /></div>
            ) : reports.length === 0 ? (
              <div className="empty-state"><span>📋</span><span>No active incidents</span></div>
            ) : (
              reports.slice(0, 6).map((r, i) => <IncidentRow key={i} report={r} index={i} />)
            )}
          </div>
        </div>
      </div>

      {/* ── Donation Pipeline + Resources ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {/* Donation pipeline */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Heart size={15} color="#8B5CF6" />
            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Donation Pipeline</span>
          </div>
          {donations === null ? (
            <div style={{ textAlign: 'center', padding: '1.5rem' }}><span className="spinner" /></div>
          ) : (
            <>
              {[
                { status: 'PENDING',   label: '⏳ Pending',   color: '#F59E0B' },
                { status: 'ACCEPTED',  label: '✔ Accepted',   color: '#3B82F6' },
                { status: 'DELIVERED', label: '📦 Delivered', color: '#10B981' },
              ].map(({ status, label, color }) => (
                <DonationBar
                  key={status}
                  label={label}
                  count={donations.filter(d => d.status === status).length}
                  total={donations.length}
                  color={color}
                />
              ))}
              <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.25)', marginTop: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                {donations.length} donations tracked in total
              </div>
            </>
          )}
        </div>

        {/* Resource tracking */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Package size={15} color="#06B6D4" />
            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Resource Overview</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <ResourceCard icon={Waves}       label="Rescue Boats"  value={12}  max={20} color="#3B82F6" />
            <ResourceCard icon={Package}     label="Medical Kits"  value={284} max={400} color="#10B981" />
            <ResourceCard icon={Users}       label="Relief Teams"  value={28}  max={40} color="#8B5CF6" />
            <ResourceCard icon={Navigation2} label="Safe Routes"   value={9}   max={15} color="#06B6D4" />
          </div>
        </div>
      </div>

      {/* ── Emergency Contacts ── */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <Phone size={15} color="#EF4444" />
          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Emergency Contacts</span>
          <span style={{ marginLeft: 'auto', fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)' }}>Tap to call</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.75rem' }}>
          {[
            { name: 'NDRF',         num: '011-24363260', color: '#EF4444' },
            { name: 'Ambulance',    num: '108',          color: '#F59E0B' },
            { name: 'Police',       num: '100',          color: '#3B82F6' },
            { name: 'Control Room', num: '1070',         color: '#8B5CF6' },
          ].map(c => (
            <a
              key={c.name}
              href={`tel:${c.num}`}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem',
                padding: '0.85rem',
                background: `${c.color}0d`,
                border: `1px solid ${c.color}28`,
                borderRadius: 12,
                textDecoration: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = `${c.color}18`; e.currentTarget.style.borderColor = `${c.color}55`; e.currentTarget.style.boxShadow = `0 0 16px ${c.color}20` }}
              onMouseLeave={e => { e.currentTarget.style.background = `${c.color}0d`; e.currentTarget.style.borderColor = `${c.color}28`; e.currentTarget.style.boxShadow = 'none' }}
            >
              <Phone size={18} color={c.color} />
              <div style={{ fontWeight: 700, fontSize: '0.78rem', color: '#fff' }}>{c.name}</div>
              <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.8rem', fontWeight: 900, color: c.color }}>{c.num}</div>
            </a>
          ))}
        </div>
      </div>
    </Layout>
  )
}
