import { useState, useEffect } from 'react'
import {
  Users, Megaphone, TrendingUp, Heart,
  RefreshCw, ArrowRight
} from 'lucide-react'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar
} from 'recharts'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import { segmentsApi, campaignsApi } from '../api/api'
import toast from 'react-hot-toast'

const SEGMENT_COLORS = {
  Champions: '#10b981',
  'Loyal Customers': '#3b82f6',
  'At Risk': '#f97316',
  'Needs Attention': '#eab308',
  Lost: '#ef4444',
  Unsegmented: '#9ca3af',
}

const CHART_COLORS = ['#10b981', '#3b82f6', '#f97316', '#eab308', '#ef4444', '#9ca3af']

function generateMonthlyData() {
  const months = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now)
    d.setMonth(d.getMonth() - i)
    months.push({
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      customers: Math.floor(Math.random() * 15 + 5),
    })
  }
  return months
}

const MONTHLY_DATA = generateMonthlyData()

const STATUS_BADGE = {
  sent: 'status-sent',
  draft: 'status-draft',
}

export default function Dashboard({ setActivePage }) {
  const [summary, setSummary] = useState(null)
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    try {
      const [summaryData, campaignsData] = await Promise.all([
        segmentsApi.getSummary(),
        campaignsApi.getAll(),
      ])
      setSummary(summaryData)
      setCampaigns(campaignsData.campaigns || [])
    } catch (err) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading dashboard..." />

  const total = summary?.total || 0
  const activeCampaigns = campaigns.filter(c => c.status === 'sent').length
  const avgRfm = summary?.avgRfmScore || 0
  const retentionRate = summary?.retentionRate || 0

  // Segment pie data
  const pieData = summary?.segments
    ? Object.entries(summary.segments)
        .filter(([, v]) => v.count > 0)
        .map(([name, v]) => ({ name, value: v.count }))
    : []

  // Average RFM per segment bar chart
  const avgRfmBarData = summary?.segments
    ? Object.entries(summary.segments)
        .filter(([, v]) => v.count > 0)
        .map(([name, v]) => ({ name: name.replace(' ', '\n'), avgRfm: v.avgRfmScore }))
    : []

  // Channel distribution
  const channelData = summary?.segments
    ? (() => {
        const counts = { email: 0, sms: 0, whatsapp: 0 }
        Object.values(summary.segments).forEach(seg => {
          (seg.customers || []).forEach(c => {
            if (counts[c.channel] !== undefined) counts[c.channel]++
          })
        })
        return Object.entries(counts)
          .filter(([, v]) => v > 0)
          .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
      })()
    : []

  // Campaign open rate bar chart
  const campaignChartData = campaigns.slice(0, 5).map(c => ({
    name: c.name.length > 15 ? c.name.slice(0, 15) + '…' : c.name,
    openRate: c.open_rate || 0,
  }))

  const recentCampaigns = campaigns.slice(0, 5)

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3">
          <p className="text-xs font-semibold text-gray-600 mb-1">{label}</p>
          {payload.map((entry, i) => (
            <p key={i} className="text-sm font-bold" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
              {entry.name === 'openRate' ? '%' : ''}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">Your retail analytics at a glance</p>
        </div>
        <button
          onClick={fetchData}
          className="btn-secondary"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Customers"
          value={total.toLocaleString()}
          subtitle="All time customers"
          icon={Users}
          color="indigo"
          trend="up"
          trendValue={total > 0 ? `${total} active records` : 'No data yet'}
        />
        <StatCard
          title="Active Campaigns"
          value={activeCampaigns}
          subtitle={`${campaigns.length} total campaigns`}
          icon={Megaphone}
          color="blue"
          trend={activeCampaigns > 0 ? 'up' : 'neutral'}
          trendValue={activeCampaigns > 0 ? 'Campaigns running' : 'No sent campaigns'}
        />
        <StatCard
          title="Avg RFM Score"
          value={avgRfm > 0 ? avgRfm.toFixed(1) : '—'}
          subtitle="Out of 15 max score"
          icon={TrendingUp}
          color="emerald"
          trend={avgRfm >= 8 ? 'up' : avgRfm > 0 ? 'down' : 'neutral'}
          trendValue={avgRfm > 0 ? `Score: ${avgRfm}/15` : 'Calculate RFM first'}
        />
        <StatCard
          title="Retention Rate"
          value={retentionRate > 0 ? `${retentionRate}%` : '—'}
          subtitle="Champions + Loyal Customers"
          icon={Heart}
          color="rose"
          trend={retentionRate >= 40 ? 'up' : retentionRate > 0 ? 'down' : 'neutral'}
          trendValue={retentionRate > 0 ? `${retentionRate}% retained` : 'No segment data'}
        />
      </div>

      {total === 0 ? (
        <div className="card p-6">
          <EmptyState
            icon={Users}
            title="No customer data yet"
            description="Upload customer data or load sample data to see your dashboard analytics."
            action={
              <button className="btn-primary" onClick={() => setActivePage('upload')}>
                <ArrowRight size={15} /> Get Started
              </button>
            }
          />
        </div>
      ) : (
        <>
          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Segment Distribution Donut */}
            <div className="card p-5">
              <h3 className="section-title mb-4">Segment Distribution</h3>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={SEGMENT_COLORS[entry.name] || CHART_COLORS[index]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value, name) => [value, name]} />
                    <Legend
                      formatter={(value) => (
                        <span style={{ fontSize: '12px', color: '#6b7280' }}>{value}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState
                  title="No segment data"
                  description="Calculate RFM scores to see segment distribution"
                />
              )}
            </div>

            {/* Customer Acquisition Trend */}
            <div className="card p-5">
              <h3 className="section-title mb-4">Customer Acquisition Trend</h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={MONTHLY_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="customers"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    dot={{ fill: '#6366f1', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#4f46e5' }}
                    name="New Customers"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Campaign Open Rate */}
            <div className="card p-5">
              <h3 className="section-title mb-4">Campaign Open Rates</h3>
              {campaignChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={campaignChartData} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} unit="%" domain={[0, 100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="openRate" name="openRate" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState
                  title="No campaign data"
                  description="Create campaigns to see open rate charts"
                />
              )}
            </div>

            {/* Channel Distribution */}
            <div className="card p-5">
              <h3 className="section-title mb-4">Channel Distribution</h3>
              {channelData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={channelData}
                      cx="50%"
                      cy="50%"
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={false}
                    >
                      {channelData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={['#6366f1', '#10b981', '#f97316'][index % 3]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend formatter={(value) => <span style={{ fontSize: '12px', color: '#6b7280' }}>{value}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No channel data" description="Upload customers to see channel distribution" />
              )}
            </div>
          </div>

          {/* Recent Campaigns Table */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title">Recent Campaigns</h3>
              <button className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1" onClick={() => setActivePage('campaigns')}>
                View all <ArrowRight size={13} />
              </button>
            </div>
            {recentCampaigns.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="table-header">Campaign Name</th>
                      <th className="table-header">Target Segment</th>
                      <th className="table-header">Channel</th>
                      <th className="table-header">Sent Count</th>
                      <th className="table-header">Open Rate</th>
                      <th className="table-header">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentCampaigns.map(campaign => (
                      <tr key={campaign.id} className="table-row-hover border-b border-gray-50">
                        <td className="table-cell font-medium text-gray-900">{campaign.name}</td>
                        <td className="table-cell">
                          <span className="badge bg-indigo-50 text-indigo-700">{campaign.segment_target}</span>
                        </td>
                        <td className="table-cell capitalize">{campaign.channel}</td>
                        <td className="table-cell">{campaign.sent_count > 0 ? campaign.sent_count.toLocaleString() : '—'}</td>
                        <td className="table-cell">{campaign.open_rate > 0 ? `${campaign.open_rate}%` : '—'}</td>
                        <td className="table-cell">
                          <span className={STATUS_BADGE[campaign.status] || 'badge bg-gray-100 text-gray-600'}>
                            {campaign.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={Megaphone}
                title="No campaigns yet"
                description="Create your first campaign to see it here"
                action={
                  <button className="btn-primary" onClick={() => setActivePage('campaigns')}>
                    <Megaphone size={15} /> Create Campaign
                  </button>
                }
              />
            )}
          </div>
        </>
      )}
    </div>
  )
}
