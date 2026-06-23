import { useState, useEffect } from 'react'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'
import { Download, ChevronDown, ChevronUp, Users, RefreshCw } from 'lucide-react'
import { segmentsApi } from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import toast from 'react-hot-toast'

const SEGMENT_CONFIG = {
  Champions:       { color: '#10b981', badgeClass: 'badge-champions', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-800', icon: '🏆' },
  'Loyal Customers':{ color: '#3b82f6', badgeClass: 'badge-loyal',    bg: 'bg-blue-50',    border: 'border-blue-200',    text: 'text-blue-800',    icon: '💙' },
  'At Risk':       { color: '#f97316', badgeClass: 'badge-atrisk',    bg: 'bg-orange-50',  border: 'border-orange-200',  text: 'text-orange-800',  icon: '⚠️' },
  'Needs Attention':{ color: '#eab308', badgeClass: 'badge-needs',    bg: 'bg-yellow-50',  border: 'border-yellow-200',  text: 'text-yellow-800',  icon: '🔔' },
  Lost:            { color: '#ef4444', badgeClass: 'badge-lost',      bg: 'bg-red-50',     border: 'border-red-200',     text: 'text-red-800',     icon: '❌' },
  Unsegmented:     { color: '#9ca3af', badgeClass: 'badge-unsegmented',bg: 'bg-gray-50',   border: 'border-gray-200',    text: 'text-gray-600',    icon: '⬜' },
}

function exportSegmentCSV(segmentName, customers) {
  if (!customers || customers.length === 0) {
    toast.error('No customers in this segment to export')
    return
  }
  const headers = ['id','name','email','phone','last_purchase_date','purchase_count','total_spend','channel','recency_score','frequency_score','monetary_score','rfm_score','segment']
  const rows = customers.map(c => headers.map(h => JSON.stringify(c[h] ?? '')).join(','))
  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `segment_${segmentName.replace(/\s+/g, '_').toLowerCase()}.csv`
  a.click()
  URL.revokeObjectURL(url)
  toast.success(`Exported ${customers.length} customers from ${segmentName}`)
}

function SegmentCard({ name, data, isExpanded, onToggle }) {
  const cfg = SEGMENT_CONFIG[name] || SEGMENT_CONFIG.Unsegmented
  if (!data || data.count === 0) return null

  return (
    <div className={`card border ${cfg.border}`}>
      {/* Card Header */}
      <div
        className={`p-4 flex items-center gap-3 cursor-pointer ${cfg.bg} rounded-t-2xl`}
        onClick={onToggle}
      >
        <span className="text-xl">{cfg.icon}</span>
        <div className="flex-1 min-w-0">
          <h3 className={`font-bold text-sm ${cfg.text}`}>{name}</h3>
          <p className="text-xs text-gray-500">{data.count} customers &bull; Avg RFM: {data.avgRfmScore}</p>
        </div>
        <div className="flex items-center gap-3 ml-auto">
          <div className="text-right">
            <p className={`text-lg font-bold ${cfg.text}`}>{data.percentage}%</p>
          </div>
          <button
            className="p-1.5 rounded-lg hover:bg-white/50 transition-colors"
            onClick={(e) => { e.stopPropagation(); exportSegmentCSV(name, data.customers) }}
            title="Export CSV"
          >
            <Download size={15} className="text-gray-500" />
          </button>
          {isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-4 py-2 border-t border-gray-100">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${data.percentage}%`, backgroundColor: cfg.color }}
          />
        </div>
      </div>

      {/* Expanded customers list */}
      {isExpanded && (
        <div className="border-t border-gray-100">
          <div className="overflow-x-auto max-h-64 overflow-y-auto">
            <table className="w-full min-w-[500px]">
              <thead className="sticky top-0 bg-white z-10">
                <tr className="border-b border-gray-100">
                  <th className="table-header">Name</th>
                  <th className="table-header">Email</th>
                  <th className="table-header">RFM Score</th>
                  <th className="table-header">Channel</th>
                  <th className="table-header">Last Purchase</th>
                </tr>
              </thead>
              <tbody>
                {(data.customers || []).map(c => (
                  <tr key={c.id} className="table-row-hover border-b border-gray-50">
                    <td className="table-cell font-medium">{c.name}</td>
                    <td className="table-cell text-gray-500">{c.email || '—'}</td>
                    <td className="table-cell">
                      <span className="font-bold text-gray-900">{c.rfm_score}</span>
                      <span className="text-xs text-gray-400">/15</span>
                    </td>
                    <td className="table-cell capitalize">{c.channel}</td>
                    <td className="table-cell">{c.last_purchase_date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default function SegmentView() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [expandedSegments, setExpandedSegments] = useState({})

  useEffect(() => {
    fetchSummary()
  }, [])

  async function fetchSummary() {
    setLoading(true)
    try {
      const data = await segmentsApi.getSummary()
      setSummary(data)
    } catch (err) {
      toast.error(err.message || 'Failed to load segment data')
    } finally {
      setLoading(false)
    }
  }

  function toggleSegment(name) {
    setExpandedSegments(prev => ({ ...prev, [name]: !prev[name] }))
  }

  if (loading) return <LoadingSpinner text="Loading segments..." />

  const total = summary?.total || 0
  const segments = summary?.segments || {}

  // Pie chart data
  const pieData = Object.entries(segments)
    .filter(([, v]) => v.count > 0)
    .map(([name, v]) => ({ name, value: v.count }))

  // Bar chart: avg RFM per segment
  const barData = Object.entries(segments)
    .filter(([, v]) => v.count > 0)
    .map(([name, v]) => ({
      name: name.length > 8 ? name.split(' ')[0] : name,
      avgRfm: v.avgRfmScore,
      fullName: name,
    }))

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-3 py-2">
          <p className="text-xs font-semibold text-gray-700">{payload[0]?.payload?.fullName || label}</p>
          <p className="text-sm font-bold text-indigo-600">Avg RFM: {payload[0]?.value}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Segment Analytics</h1>
          <p className="page-subtitle">Customer distribution across RFM segments</p>
        </div>
        <button className="btn-secondary" onClick={fetchSummary}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* Total customers KPI */}
      <div className="card p-5 border border-indigo-100 bg-gradient-to-r from-indigo-50 to-blue-50">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center">
            <Users size={24} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Total Customers</p>
            <p className="text-3xl font-bold text-gray-900">{total.toLocaleString()}</p>
            <p className="text-sm text-gray-500">Retention Rate: <strong>{summary?.retentionRate || 0}%</strong></p>
          </div>
        </div>
      </div>

      {total === 0 ? (
        <div className="card p-6">
          <EmptyState
            icon={Users}
            title="No segment data available"
            description="Upload customers and calculate RFM scores to see segment analytics."
          />
        </div>
      ) : (
        <>
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Pie chart */}
            <div className="card p-5">
              <h3 className="section-title mb-4">Segment Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={SEGMENT_CONFIG[entry.name]?.color || '#9ca3af'}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val, name) => [`${val} customers`, name]} />
                  <Legend
                    formatter={(value) => (
                      <span style={{ fontSize: '12px', color: '#6b7280' }}>{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Bar chart: avg RFM */}
            <div className="card p-5">
              <h3 className="section-title mb-4">Average RFM Score by Segment</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={barData} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 15]}
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avgRfm" radius={[6, 6, 0, 0]}>
                    {barData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={SEGMENT_CONFIG[entry.fullName]?.color || '#6366f1'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Segment Cards */}
          <div>
            <h3 className="section-title mb-3">Segment Breakdown</h3>
            <div className="space-y-3">
              {Object.entries(segments).map(([name, data]) => (
                <SegmentCard
                  key={name}
                  name={name}
                  data={data}
                  isExpanded={expandedSegments[name]}
                  onToggle={() => toggleSegment(name)}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
