import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';

// ── Simulated Datadog API ──────────────────────────────────────────────
function fetchMetrics() {
  return {
    cpu:     Math.floor(Math.random() * 60 + 20),
    memory:  Math.floor(Math.random() * 50 + 30),
    network: Math.floor(Math.random() * 800 + 100),
    services: [
      { name: 'api-gateway',    status: Math.random() > 0.2 ? 'healthy' : 'critical' },
      { name: 'auth-service',   status: Math.random() > 0.3 ? 'healthy' : 'warning'  },
      { name: 'payment-service',status: Math.random() > 0.15? 'healthy' : 'critical' },
      { name: 'db-primary',     status: Math.random() > 0.1 ? 'healthy' : 'warning'  },
    ]
  };
}

// ── Color helper ───────────────────────────────────────────────────────
function getColor(value, warn = 60, crit = 80) {
  if (value >= crit) return { bg: '#fee2e2', text: '#dc2626', label: 'Critical' };
  if (value >= warn) return { bg: '#fef9c3', text: '#ca8a04', label: 'Warning'  };
  return                     { bg: '#dcfce7', text: '#16a34a', label: 'Healthy'  };
}

function statusColor(s) {
  if (s === 'critical') return { bg: '#fee2e2', text: '#dc2626' };
  if (s === 'warning')  return { bg: '#fef9c3', text: '#ca8a04' };
  return                       { bg: '#dcfce7', text: '#16a34a' };
}

// ── Incidents (static demo data) ──────────────────────────────────────
const INCIDENTS = [
  { id: 'INC-001', title: 'High CPU on prod-server-01', priority: 'P1', status: 'Open',        sla: 30  },
  { id: 'INC-002', title: 'Memory leak in auth-service', priority: 'P2', status: 'In Progress', sla: 120 },
  { id: 'INC-003', title: 'Network latency spike – US-East', priority: 'P2', status: 'In Progress', sla: 90 },
  { id: 'INC-004', title: 'DB connection timeout',      priority: 'P3', status: 'Resolved',    sla: 240 },
];

function priorityStyle(p) {
  if (p === 'P1') return { background: '#fee2e2', color: '#dc2626' };
  if (p === 'P2') return { background: '#fef9c3', color: '#ca8a04' };
  return                 { background: '#dcfce7', color: '#16a34a' };
}

function statusStyle(s) {
  if (s === 'Open')        return { background: '#fee2e2', color: '#dc2626' };
  if (s === 'In Progress') return { background: '#fef9c3', color: '#ca8a04' };
  return                          { background: '#dcfce7', color: '#16a34a' };
}

// ── Main Dashboard ─────────────────────────────────────────────────────
export default function Dashboard() {
  const [metrics, setMetrics]     = useState(fetchMetrics());
  const [history, setHistory]     = useState([]);
  const [lastUpdated, setUpdated] = useState(new Date());
  const [countdown, setCountdown] = useState(30);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const tick = setInterval(() => {
      const m = fetchMetrics();
      setMetrics(m);
      setUpdated(new Date());
      setCountdown(30);
      setHistory(prev => {
        const next = [...prev, {
          time: new Date().toLocaleTimeString(),
          cpu: m.cpu,
          memory: m.memory,
          network: m.network
        }];
        return next.slice(-10); // keep last 10 points
      });
    }, 30000);

    // Countdown timer
    const counter = setInterval(() => {
      setCountdown(c => c > 0 ? c - 1 : 0);
    }, 1000);

    // Seed initial history
    setHistory(Array.from({ length: 6 }, (_, i) => ({
      time: `${i * 5}s`,
      cpu: Math.floor(Math.random() * 60 + 20),
      memory: Math.floor(Math.random() * 50 + 30),
      network: Math.floor(Math.random() * 800 + 100),
    })));

    return () => { clearInterval(tick); clearInterval(counter); };
  }, []);

  const cpu  = getColor(metrics.cpu);
  const mem  = getColor(metrics.memory);

  return (
    <div style={{ fontFamily: 'Inter, sans-serif', background: '#f8fafc', minHeight: '100vh', padding: '0' }}>

      {/* ── Header ── */}
      <div style={{ background: '#1e293b', color: '#fff', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>🖥️ NOC Monitoring Dashboard</div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>Real-time Infrastructure Observability · Powered by Datadog API</div>
        </div>
        <div style={{ textAlign: 'right', fontSize: 12, color: '#94a3b8' }}>
          <div>Last updated: {lastUpdated.toLocaleTimeString()}</div>
          <div style={{ color: countdown < 10 ? '#f87171' : '#4ade80' }}>Next refresh in {countdown}s</div>
        </div>
      </div>

      <div style={{ padding: '24px 32px' }}>

        {/* ── Metric Cards ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 28 }}>

          {/* CPU */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>CPU Usage</div>
            <div style={{ fontSize: 40, fontWeight: 700, color: cpu.text }}>{metrics.cpu}%</div>
            <div style={{ marginTop: 8, display: 'inline-block', padding: '3px 10px', borderRadius: 20, background: cpu.bg, color: cpu.text, fontSize: 12, fontWeight: 600 }}>{cpu.label}</div>
            <div style={{ marginTop: 8, fontSize: 12, color: '#94a3b8' }}>Threshold: Warn 60% · Crit 80%</div>
          </div>

          {/* Memory */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>Memory Usage</div>
            <div style={{ fontSize: 40, fontWeight: 700, color: mem.text }}>{metrics.memory}%</div>
            <div style={{ marginTop: 8, display: 'inline-block', padding: '3px 10px', borderRadius: 20, background: mem.bg, color: mem.text, fontSize: 12, fontWeight: 600 }}>{mem.label}</div>
            <div style={{ marginTop: 8, fontSize: 12, color: '#94a3b8' }}>Threshold: Warn 60% · Crit 80%</div>
          </div>

          {/* Network */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>Network Throughput</div>
            <div style={{ fontSize: 40, fontWeight: 700, color: '#2563eb' }}>{metrics.network}</div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Mbps</div>
            <div style={{ marginTop: 8, fontSize: 12, color: '#94a3b8' }}>Baseline: 200–900 Mbps</div>
          </div>
        </div>

        {/* ── Charts ── */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.07)', marginBottom: 28 }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: '#1e293b' }}>📈 Metric History (last 10 snapshots)</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="time" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="cpu"     stroke="#dc2626" strokeWidth={2} dot={false} name="CPU %" />
              <Line type="monotone" dataKey="memory"  stroke="#2563eb" strokeWidth={2} dot={false} name="Memory %" />
              <Line type="monotone" dataKey="network" stroke="#16a34a" strokeWidth={2} dot={false} name="Network Mbps" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* ── Service Health ── */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.07)', marginBottom: 28 }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: '#1e293b' }}>🔧 Service Health</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {metrics.services.map(s => {
              const c = statusColor(s.status);
              return (
                <div key={s.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: 14, fontWeight: 500, color: '#334155' }}>{s.name}</span>
                  <span style={{ padding: '3px 12px', borderRadius: 20, background: c.bg, color: c.text, fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>{s.status}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Incident Tracker ── */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: '#1e293b' }}>🚨 Incident Tracker</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f1f5f9' }}>
                {['ID', 'Title', 'Priority', 'Status', 'SLA (min left)'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', color: '#475569', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {INCIDENTS.map((inc, i) => (
                <tr key={inc.id} style={{ borderBottom: '1px solid #f1f5f9', background: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={{ padding: '12px 14px', color: '#2563eb', fontWeight: 600 }}>{inc.id}</td>
                  <td style={{ padding: '12px 14px', color: '#334155' }}>{inc.title}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={{ ...priorityStyle(inc.priority), padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{inc.priority}</span>
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={{ ...statusStyle(inc.status), padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{inc.status}</span>
                  </td>
                  <td style={{ padding: '12px 14px', color: inc.sla < 60 ? '#dc2626' : '#16a34a', fontWeight: 600 }}>{inc.sla} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}