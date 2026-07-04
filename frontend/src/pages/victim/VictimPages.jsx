import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import StatCard from '../../components/StatCard'
import HeatmapTable from '../../components/HeatmapTable'
import LocationPicker from '../../components/LocationPicker'
import { victimAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

/* ── Victim Dashboard ── */
export function VictimDashboard() {
  const { username } = useAuth()
  const [reports, setReports] = useState(null)

  useEffect(() => {
    if (username) victimAPI.myReports(username).then(r => setReports(r.data)).catch(() => setReports([]))
  }, [username])

  const avgSeverity = reports?.length
    ? (reports.reduce((a, b) => a + (b.severityScore || 0), 0) / reports.length).toFixed(1)
    : 0

  return (
    <Layout>
      <div className="topbar">
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--warning)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
            Victim Portal
          </div>
          <div className="page-title">Your Safety Dashboard</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.76rem', color: 'var(--text-dim)' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b', display: 'inline-block', boxShadow: '0 0 6px #f59e0b', animation: 'pulse 1.5s infinite' }} />
          ID: {username}
        </div>
      </div>

      {/* Emergency notice */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
        background: 'rgba(239,68,68,0.07)',
        border: '1px solid rgba(239,68,68,0.22)',
        borderLeft: '4px solid var(--danger)',
        borderRadius: 10,
        padding: '0.9rem 1.1rem',
        marginBottom: '1.75rem',
      }}>
        <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>🚨</span>
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--danger-light)', marginBottom: '0.2rem' }}>
            Emergency Notice
          </div>
          <div style={{ fontSize: '0.8rem', color: 'rgba(239,68,68,0.75)', lineHeight: 1.6 }}>
            If you are in immediate danger, contact local authorities immediately. Use this portal to report flood incidents and coordinate rescue operations.
          </div>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.75rem' }}>
        <StatCard label="My Reports"      value={reports?.length}                                        icon="📋" color="var(--warning)" />
        <StatCard label="Avg Severity"    value={avgSeverity}                                             icon="📊" color={avgSeverity >= 8 ? 'var(--danger)' : avgSeverity >= 5 ? 'var(--warning)' : 'var(--success)'} sublabel="Out of 10" />
        <StatCard label="Critical Reports" value={reports?.filter(r => r.severityScore >= 8).length}     icon="⚠️" color="var(--danger)" />
      </div>

      <div className="card">
        <div className="section-header">
          <span className="section-title">My Recent Reports</span>
          <div className="section-line" />
        </div>

        {reports === null ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><span className="spinner" style={{ width: 28, height: 28 }} /></div>
        ) : reports.length === 0 ? (
          <div className="empty-state"><span style={{ fontSize: '2rem' }}>📋</span><span>No reports filed yet</span></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {reports.slice(0, 5).map((r, i) => {
              const sc = r.severityScore
              const borderCol = sc >= 8 ? 'var(--danger)' : sc >= 5 ? 'var(--warning)' : 'var(--success)'
              const bgCol     = sc >= 8 ? 'rgba(239,68,68,0.05)' : sc >= 5 ? 'rgba(245,158,11,0.05)' : 'rgba(16,185,129,0.05)'
              return (
                <div key={i} style={{
                  padding: '0.85rem 1rem',
                  background: bgCol,
                  border: `1px solid ${borderCol}28`,
                  borderLeft: `3px solid ${borderCol}`,
                  borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem',
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text)', marginBottom: '0.2rem' }}>{r.title}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)', lineHeight: 1.5 }}>
                      {r.description?.slice(0, 70)}{r.description?.length > 70 ? '…' : ''}
                    </div>
                  </div>
                  <span className={`badge ${sc >= 8 ? 'badge-critical' : sc >= 6 ? 'badge-high' : sc >= 4 ? 'badge-medium' : 'badge-low'}`}>
                    {sc}/10
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}

/* ── Victim Report ── */
export function VictimReport() {
  const { username } = useAuth()
  const [form,    setForm]    = useState({ title: '', description: '', latitude: '', longitude: '', severityScore: 5 })
  const [msg,     setMsg]     = useState('')
  const [loading, setLoading] = useState(false)

  const handleLocationChange = (lat, lng) => setForm(f => ({ ...f, latitude: lat, longitude: lng }))

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('')
    try {
      await victimAPI.createReport(username, {
        ...form,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        severityScore: parseInt(form.severityScore),
      })
      setMsg('✓ Flood report submitted! Rescue teams have been notified.')
      setForm({ title: '', description: '', latitude: '', longitude: '', severityScore: 5 })
    } catch (err) {
      setMsg('✗ ' + (err.response?.data?.message || 'Failed to submit report.'))
    } finally { setLoading(false) }
  }

  const sc = form.severityScore
  const severityColor = sc >= 8 ? 'var(--danger)' : sc >= 5 ? 'var(--warning)' : 'var(--success)'
  const severityLabel = sc >= 8 ? 'CRITICAL' : sc >= 6 ? 'HIGH' : sc >= 4 ? 'MEDIUM' : 'LOW'

  return (
    <Layout>
      <div className="topbar">
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--danger)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
            Emergency Report
          </div>
          <div className="page-title">Report Flood Incident</div>
        </div>
      </div>

      <div style={{ maxWidth: 680 }}>
        {msg && <div className={`alert ${msg.startsWith('✓') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        <div className="card">
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.6rem',
            padding: '0.75rem 1rem',
            background: 'rgba(239,68,68,0.07)',
            border: '1px solid rgba(239,68,68,0.18)',
            borderRadius: 8,
            marginBottom: '1.5rem',
          }}>
            <span>🚨</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--danger-light)', fontWeight: 500 }}>
              Provide accurate information — this report will be used to coordinate rescue operations
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Incident Title</label>
              <input className="form-input" placeholder="e.g. Severe flooding in Sector 4" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" placeholder="Describe the flood situation in detail — number of people affected, water level, access routes blocked…" rows={4} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
            </div>

            <LocationPicker lat={form.latitude} lng={form.longitude} onChange={handleLocationChange} label="INCIDENT LOCATION — GPS / MAP PIN / MANUAL" />

            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Severity Score (1–10)</span>
                <span style={{
                  color: severityColor,
                  background: `${severityColor}18`,
                  border: `1px solid ${severityColor}30`,
                  borderRadius: 999,
                  padding: '0.15rem 0.6rem',
                  fontSize: '0.7rem', fontWeight: 700,
                }}>
                  {form.severityScore}/10 — {severityLabel}
                </span>
              </label>
              <input
                type="range" min={1} max={10} step={1}
                value={form.severityScore}
                onChange={e => setForm({ ...form, severityScore: parseInt(e.target.value) })}
                style={{ width: '100%', accentColor: severityColor, cursor: 'pointer', height: 22 }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', color: 'var(--text-dim)', marginTop: '0.15rem' }}>
                <span>1 — Low</span><span>5 — Medium</span><span>8 — High</span><span>10 — Critical</span>
              </div>
            </div>

            <button type="submit" className="btn btn-danger" disabled={loading} style={{ width: '100%', marginTop: '0.5rem', minHeight: 44, fontSize: '0.88rem', fontWeight: 700, letterSpacing: '0.02em' }}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Submitting report…</> : '🚨 Submit Emergency Report'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  )
}

/* ── Victim My Reports ── */
export function VictimMyReports() {
  const { username } = useAuth()
  const [data, setData] = useState(null)
  useEffect(() => {
    if (username) victimAPI.myReports(username).then(r => setData(r.data)).catch(() => setData([]))
  }, [username])

  return (
    <Layout>
      <div className="topbar">
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--warning)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
            My History
          </div>
          <div className="page-title">My Flood Reports</div>
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.18)', borderRadius: 8, padding: '0.4rem 0.8rem' }}>
          {data ? `${data.length} filed` : '...'}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(310px,1fr))', gap: '1rem' }}>
        {data === null ? (
          <div style={{ textAlign: 'center', padding: '3rem', gridColumn: '1/-1' }}>
            <span className="spinner" style={{ width: 36, height: 36 }} />
          </div>
        ) : data.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <span style={{ fontSize: '2rem' }}>📋</span>
            <span>No reports filed yet</span>
          </div>
        ) : data.map((r, i) => {
          const sc = r.severityScore
          const borderCol = sc >= 8 ? 'var(--danger)' : sc >= 6 ? 'var(--warning)' : sc >= 4 ? 'var(--primary)' : 'var(--success)'
          return (
            <div key={i} className="card" style={{ borderTopColor: borderCol }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem', gap: '0.5rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)', flex: 1, lineHeight: 1.3 }}>{r.title}</div>
                <span className={`badge ${sc >= 8 ? 'badge-critical' : sc >= 6 ? 'badge-high' : sc >= 4 ? 'badge-medium' : 'badge-low'}`}>
                  {sc}/10
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
                {r.description?.slice(0, 110)}{r.description?.length > 110 ? '…' : ''}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)', borderTop: '1px solid var(--border)', paddingTop: '0.6rem' }}>
                ID #{r._id?.slice(-10)}
              </div>
            </div>
          )
        })}
      </div>
    </Layout>
  )
}

/* ── Victim Heatmap ── */
export function VictimHeatmap() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    victimAPI.heatmap().then(r => { setData(r.data); setLoading(false) }).catch(() => { setData([]); setLoading(false) })
  }, [])

  return (
    <Layout>
      <div className="topbar">
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--danger)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
            Live Intelligence
          </div>
          <div className="page-title">Danger Zone Map</div>
        </div>
        <div className="live-badge"><div className="live-dot" /> LIVE</div>
      </div>
      <div className="card"><HeatmapTable data={data} loading={loading} /></div>
    </Layout>
  )
}
