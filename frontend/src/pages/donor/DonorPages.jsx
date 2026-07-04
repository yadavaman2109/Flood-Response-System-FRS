import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import StatCard from '../../components/StatCard'
import HeatmapTable from '../../components/HeatmapTable'
import { donorAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

/* ── Donor Dashboard ── */
export function DonorDashboard() {
  const { username } = useAuth()
  const [donations, setDonations] = useState(null)
  const [requests,  setRequests]  = useState(null)

  useEffect(() => {
    if (username) donorAPI.myDonations(username).then(r => setDonations(r.data)).catch(() => setDonations([]))
    donorAPI.requests().then(r => setRequests(r.data)).catch(() => setRequests([]))
  }, [username])

  return (
    <Layout>
      <div className="topbar">
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
            Donor Portal
          </div>
          <div className="page-title">Good day, {username} 👋</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.76rem', color: 'var(--text-dim)' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', display: 'inline-block', boxShadow: '0 0 6px var(--success)' }} />
          Active
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.75rem' }}>
        <StatCard label="My Donations"  value={donations?.length}                                              icon="💝" color="var(--primary)" />
        <StatCard label="Open Requests" value={requests?.filter(r => r.status === 'OPEN').length}              icon="📋" color="var(--warning)" sublabel="Awaiting donors" />
        <StatCard label="Delivered"     value={donations?.filter(d => d.status === 'DELIVERED').length}        icon="✅" color="var(--success)" sublabel="Confirmed" />
      </div>

      <div className="card">
        <div className="section-header">
          <span className="section-title">Recent Donations</span>
          <div className="section-line" />
        </div>

        {donations === null ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><span className="spinner" style={{ width: 28, height: 28 }} /></div>
        ) : donations.length === 0 ? (
          <div className="empty-state">
            <span style={{ fontSize: '2rem' }}>💝</span>
            <span>No donations yet — start helping today</span>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Item</th><th>Qty</th><th>Status</th><th>Request ID</th></tr></thead>
              <tbody>
                {donations.slice(0, 5).map((d, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, color: 'var(--text)' }}>{d.itemName}</td>
                    <td>{d.quantity}</td>
                    <td><span className={`badge badge-${d.status?.toLowerCase()}`}>{d.status}</span></td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                      #{d.ngoRequestId?.slice(-8)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  )
}

/* ── Donor Requests ── */
export function DonorRequests() {
  const { username } = useAuth()
  const [requests, setRequests] = useState(null)
  const [modal,    setModal]    = useState(null)
  const [form,     setForm]     = useState({ itemName: '', quantity: '' })
  const [msg,      setMsg]      = useState('')
  const [loading,  setLoading]  = useState(false)

  useEffect(() => {
    donorAPI.requests().then(r => setRequests(r.data)).catch(() => setRequests([]))
  }, [])

  const handleDonate = async (e) => {
    e.preventDefault()
    setLoading(true); setMsg('')
    try {
      await donorAPI.donate(modal._id, username, {
        itemName: form.itemName, quantity: parseInt(form.quantity),
        status: 'PENDING', donatedAt: Date.now(),
      })
      setMsg('✓ Donation submitted successfully!')
      setForm({ itemName: '', quantity: '' }); setModal(null)
    } catch (err) {
      setMsg('✗ ' + (err.response?.data?.message || 'Donation failed.'))
    } finally { setLoading(false) }
  }

  const remaining = modal ? modal.quantityNeeded - modal.quantityReceived : 0

  return (
    <Layout>
      <div className="topbar">
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
            Aid Requests
          </div>
          <div className="page-title">Available Requests</div>
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.18)', borderRadius: 8, padding: '0.4rem 0.8rem' }}>
          {requests ? `${requests.length} active` : '...'}
        </div>
      </div>

      {msg && <div className={`alert ${msg.startsWith('✓') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

      {/* Donate modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', backdropFilter: 'blur(4px)' }}>
          <div style={{
            background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 16,
            padding: '1.75rem', width: '100%', maxWidth: 420,
            animation: 'fadeInUp 0.2s ease both',
            boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
            position: 'relative',
          }}>
            <div style={{ position: 'absolute', inset: '0 0 auto', height: 2, background: 'linear-gradient(90deg, var(--primary), transparent)', borderRadius: '16px 16px 0 0' }} />
            <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.25rem' }}>Submit Donation</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginBottom: '1.25rem' }}>
              For: <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{modal.title}</span>
              <br />Needs: {modal.resourceNeeded} · Remaining:&nbsp;
              <span style={{ color: 'var(--warning)', fontWeight: 600 }}>{remaining}</span>
            </div>
            <form onSubmit={handleDonate}>
              <div className="form-group">
                <label className="form-label">Item Name</label>
                <input className="form-input" placeholder="e.g. Rice bags" value={form.itemName} onChange={e => setForm({ ...form, itemName: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Quantity (max {remaining})</label>
                <input className="form-input" type="number" min={1} max={remaining} value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
                  {loading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Submitting…</> : '💝 Donate Now'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {requests === null ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}><span className="spinner" style={{ width: 36, height: 36 }} /></div>
      ) : requests.length === 0 ? (
        <div className="empty-state"><span style={{ fontSize: '2rem' }}>📋</span><span>No active aid requests right now</span></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '1rem' }}>
          {requests.map((r, i) => {
            const pct = r.quantityNeeded ? Math.min((r.quantityReceived / r.quantityNeeded) * 100, 100) : 0
            return (
              <div key={i} className="card" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)', flex: 1, lineHeight: 1.3 }}>{r.title}</div>
                  <span className={`badge badge-${r.status?.toLowerCase().replace('_', '-')}`}>{r.status}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', lineHeight: 1.6 }}>
                  {r.description?.slice(0, 90)}{r.description?.length > 90 ? '…' : ''}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--primary)', fontWeight: 600 }}>
                  Resource needed: {r.resourceNeeded}
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-dim)', marginBottom: '0.35rem' }}>
                    <span>Progress</span><span>{r.quantityReceived} / {r.quantityNeeded}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar__fill" style={{ width: `${pct}%`, background: pct >= 100 ? 'var(--success)' : 'linear-gradient(90deg,var(--primary),var(--primary-light))' }} />
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => { setModal(r); setMsg('') }}>
                  💝 Donate Now
                </button>
              </div>
            )
          })}
        </div>
      )}
    </Layout>
  )
}

/* ── Donor My Donations ── */
export function DonorMyDonations() {
  const { username } = useAuth()
  const [data, setData] = useState(null)
  useEffect(() => {
    if (username) donorAPI.myDonations(username).then(r => setData(r.data)).catch(() => setData([]))
  }, [username])

  return (
    <Layout>
      <div className="topbar">
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>My History</div>
          <div className="page-title">My Donations</div>
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.18)', borderRadius: 8, padding: '0.4rem 0.8rem' }}>
          {data ? `${data.length} total` : '...'}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {data === null ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><span className="spinner" style={{ width: 28, height: 28 }} /></div>
        ) : data.length === 0 ? (
          <div className="empty-state"><span style={{ fontSize: '2rem' }}>💝</span><span>You haven't donated yet</span></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th><th>Quantity</th><th>Status</th><th>Request ID</th><th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, color: 'var(--text)' }}>{d.itemName}</td>
                    <td>{d.quantity}</td>
                    <td><span className={`badge badge-${d.status?.toLowerCase()}`}>{d.status}</span></td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-dim)' }}>#{d.ngoRequestId?.slice(-8)}</td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                      {d.donatedAt ? new Date(d.donatedAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  )
}

/* ── Donor Heatmap ── */
export function DonorHeatmap() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    donorAPI.heatmap().then(r => { setData(r.data); setLoading(false) }).catch(() => { setData([]); setLoading(false) })
  }, [])

  return (
    <Layout>
      <div className="topbar">
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--danger)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Live Intelligence</div>
          <div className="page-title">Severity Heatmap</div>
        </div>
        <div className="live-badge"><div className="live-dot" /> LIVE</div>
      </div>
      <div className="card"><HeatmapTable data={data} loading={loading} /></div>
    </Layout>
  )
}
