import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import HeatmapTable from '../../components/HeatmapTable'
import { adminAPI } from '../../services/api'

/* Shared topbar helper */
function PageTopbar({ eyebrow, title, badge }) {
  return (
    <div className="topbar">
      <div>
        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--danger)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
          {eyebrow}
        </div>
        <div className="page-title">{title}</div>
      </div>
      {badge && (
        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', background: 'rgba(148,163,184,0.07)', border: '1px solid var(--border)', borderRadius: 8, padding: '0.4rem 0.8rem' }}>
          {badge}
        </div>
      )}
    </div>
  )
}

export function AdminReports() {
  const [data, setData] = useState(null)
  useEffect(() => { adminAPI.reports().then(r => setData(r.data)).catch(() => setData([])) }, [])

  return (
    <Layout>
      <PageTopbar eyebrow="Admin · Reports" title="Flood Reports" badge={data ? `${data.length} records` : null} />
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {data === null ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><span className="spinner" style={{ width: 28, height: 28 }} /></div>
        ) : data.length === 0 ? (
          <div className="empty-state"><span style={{ fontSize: '2rem' }}>🌊</span><span>No flood reports on record</span></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th><th>Title</th><th>Description</th><th>Severity</th><th>Victim</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-dim)' }}>#{r._id?.slice(-8)}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text)', maxWidth: 200 }}>{r.title}</td>
                    <td style={{ color: 'var(--text-muted)', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.description}</td>
                    <td>
                      <span className={`badge ${r.severityScore >= 8 ? 'badge-critical' : r.severityScore >= 6 ? 'badge-high' : r.severityScore >= 4 ? 'badge-medium' : 'badge-low'}`}>
                        {r.severityScore}/10
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-dim)' }}>#{r.victimId?.slice(-8)}</td>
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

export function AdminNgoRequests() {
  const [data, setData] = useState(null)
  useEffect(() => { adminAPI.ngoRequests().then(r => setData(r.data)).catch(() => setData([])) }, [])

  return (
    <Layout>
      <PageTopbar eyebrow="Admin · NGO" title="NGO Aid Requests" badge={data ? `${data.length} requests` : null} />
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {data === null ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><span className="spinner" style={{ width: 28, height: 28 }} /></div>
        ) : data.length === 0 ? (
          <div className="empty-state"><span style={{ fontSize: '2rem' }}>📋</span><span>No NGO requests found</span></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr><th>Title</th><th>Resource</th><th>Needed</th><th>Received</th><th>Status</th><th>NGO</th></tr>
              </thead>
              <tbody>
                {data.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, color: 'var(--text)' }}>{r.title}</td>
                    <td style={{ color: 'var(--primary)', fontWeight: 500 }}>{r.resourceNeeded}</td>
                    <td>{r.quantityNeeded}</td>
                    <td style={{ color: r.quantityReceived >= r.quantityNeeded ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>{r.quantityReceived}</td>
                    <td><span className={`badge badge-${r.status?.toLowerCase().replace('_', '-')}`}>{r.status}</span></td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-dim)' }}>#{r.ngoId?.slice(-8)}</td>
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

export function AdminDonations() {
  const [data, setData] = useState(null)
  useEffect(() => { adminAPI.donations().then(r => setData(r.data)).catch(() => setData([])) }, [])

  return (
    <Layout>
      <PageTopbar eyebrow="Admin · Finance" title="All Donations" badge={data ? `${data.length} records` : null} />
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {data === null ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><span className="spinner" style={{ width: 28, height: 28 }} /></div>
        ) : data.length === 0 ? (
          <div className="empty-state"><span style={{ fontSize: '2rem' }}>💝</span><span>No donations tracked yet</span></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr><th>Item</th><th>Quantity</th><th>Status</th><th>Donor</th><th>Request</th></tr>
              </thead>
              <tbody>
                {data.map((d, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, color: 'var(--text)' }}>{d.itemName}</td>
                    <td>{d.quantity}</td>
                    <td><span className={`badge badge-${d.status?.toLowerCase()}`}>{d.status}</span></td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-dim)' }}>#{d.donorId?.slice(-8)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-dim)' }}>#{d.ngoRequestId?.slice(-8)}</td>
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

export function AdminHeatmap() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    adminAPI.heatmap().then(r => { setData(r.data); setLoading(false) }).catch(() => { setData([]); setLoading(false) })
  }, [])

  return (
    <Layout>
      <div className="topbar">
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--danger)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Admin · Intelligence</div>
          <div className="page-title">Severity Heatmap</div>
        </div>
        <div className="live-badge"><div className="live-dot" /> LIVE</div>
      </div>
      <div className="card"><HeatmapTable data={data} loading={loading} /></div>
    </Layout>
  )
}
