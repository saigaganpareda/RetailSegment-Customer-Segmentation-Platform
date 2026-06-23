import { useState, useEffect, useMemo } from 'react'
import {
  ChevronUp, ChevronDown,
  ChevronLeft, ChevronRight, Search, Calculator, Users
} from 'lucide-react'
import { segmentsApi } from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import toast from 'react-hot-toast'

const SEGMENT_BADGE = {
  Champions: 'badge-champions',
  'Loyal Customers': 'badge-loyal',
  'At Risk': 'badge-atrisk',
  'Needs Attention': 'badge-needs',
  Lost: 'badge-lost',
  Unsegmented: 'badge-unsegmented',
}

const PAGE_SIZE = 10

function ScoreBar({ value, max = 5, color = 'indigo' }) {
  const colorMap = {
    indigo: 'bg-indigo-500',
    emerald: 'bg-emerald-500',
    orange: 'bg-orange-500',
  }
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-semibold text-gray-800 w-4 text-center">{value}</span>
      <div className="progress-bar flex-1 w-14">
        <div
          className={`progress-fill ${colorMap[color] || colorMap.indigo}`}
          style={{ width: `${(value / max) * 100}%` }}
        />
      </div>
    </div>
  )
}

export default function RFMTable() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [calculating, setCalculating] = useState(false)
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState('rfm_score')
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    fetchCustomers()
  }, [])

  async function fetchCustomers() {
    setLoading(true)
    try {
      const data = await segmentsApi.calculate()
      setCustomers(data.customers || [])
    } catch {
      // No customers yet, render empty state
      setCustomers([])
    } finally {
      setLoading(false)
    }
  }

  async function handleCalculate() {
    setCalculating(true)
    try {
      const data = await segmentsApi.calculate()
      setCustomers(data.customers || [])
      toast.success(`RFM scores calculated for ${data.customers?.length || 0} customers`)
      setPage(1)
    } catch (err) {
      toast.error(err.message || 'Failed to calculate RFM scores')
    } finally {
      setCalculating(false)
    }
  }

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
    setPage(1)
  }

  const SortIcon = ({ colKey }) => {
    if (sortKey !== colKey) return <ChevronUp size={13} className="text-gray-300" />
    return sortDir === 'asc'
      ? <ChevronUp size={13} className="text-indigo-600" />
      : <ChevronDown size={13} className="text-indigo-600" />
  }

  const filtered = useMemo(() => {
    let data = [...customers]
    if (search.trim()) {
      const q = search.toLowerCase()
      data = data.filter(c =>
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q)
      )
    }
    data.sort((a, b) => {
      let aVal = a[sortKey] ?? ''
      let bVal = b[sortKey] ?? ''
      if (typeof aVal === 'string') aVal = aVal.toLowerCase()
      if (typeof bVal === 'string') bVal = bVal.toLowerCase()
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return data
  }, [customers, search, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  if (loading) return <LoadingSpinner text="Loading RFM scores..." />

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">RFM Scores</h1>
          <p className="page-subtitle">Recency, Frequency, Monetary analysis for all customers</p>
        </div>
        <button
          className="btn-primary"
          onClick={handleCalculate}
          disabled={calculating}
        >
          {calculating ? (
            <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Calculating...</>
          ) : (
            <><Calculator size={15} /> Calculate Scores</>
          )}
        </button>
      </div>

      {customers.length === 0 ? (
        <div className="card p-4">
          <EmptyState
            icon={Users}
            title="No customers found"
            description="Upload customer data first, then calculate RFM scores."
          />
        </div>
      ) : (
        <div className="card">
          {/* Search Bar */}
          <div className="p-4 border-b border-gray-100 flex items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                className="input-field pl-9"
                placeholder="Search by name or email..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
              />
            </div>
            <span className="text-sm text-gray-500 ml-auto">
              {filtered.length} of {customers.length} customers
            </span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-gray-100">
                  {[
                    { key: 'name', label: 'Name' },
                    { key: 'email', label: 'Email' },
                    { key: 'last_purchase_date', label: 'Last Purchase' },
                    { key: 'recency_score', label: 'Recency (R)' },
                    { key: 'frequency_score', label: 'Frequency (F)' },
                    { key: 'monetary_score', label: 'Monetary (M)' },
                    { key: 'rfm_score', label: 'RFM Total' },
                    { key: 'segment', label: 'Segment' },
                  ].map(col => (
                    <th
                      key={col.key}
                      className="table-header cursor-pointer select-none hover:text-gray-800 transition-colors"
                      onClick={() => handleSort(col.key)}
                    >
                      <div className="flex items-center gap-1">
                        {col.label}
                        <SortIcon colKey={col.key} />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <EmptyState title="No results match your search" description="Try a different name or email" />
                    </td>
                  </tr>
                ) : (
                  paged.map(c => (
                    <tr key={c.id} className="table-row-hover border-b border-gray-50">
                      <td className="table-cell font-medium text-gray-900">{c.name}</td>
                      <td className="table-cell text-gray-500">{c.email || '—'}</td>
                      <td className="table-cell">{c.last_purchase_date}</td>
                      <td className="table-cell"><ScoreBar value={c.recency_score || 0} color="indigo" /></td>
                      <td className="table-cell"><ScoreBar value={c.frequency_score || 0} color="emerald" /></td>
                      <td className="table-cell"><ScoreBar value={c.monetary_score || 0} color="orange" /></td>
                      <td className="table-cell">
                        <span className="text-base font-bold text-gray-900">{c.rfm_score || 0}</span>
                        <span className="text-xs text-gray-400">/15</span>
                      </td>
                      <td className="table-cell">
                        <span className={SEGMENT_BADGE[c.segment] || 'badge-unsegmented'}>
                          {c.segment || 'Unsegmented'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages} &bull; {filtered.length} total records
            </p>
            <div className="flex items-center gap-2">
              <button
                className="btn-secondary py-1.5 px-2.5"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft size={15} />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(page - 2, totalPages - 4)) + i
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                      pageNum === page
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              })}
              <button
                className="btn-secondary py-1.5 px-2.5"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
