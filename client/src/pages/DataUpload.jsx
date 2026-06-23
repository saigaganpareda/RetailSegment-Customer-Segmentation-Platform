import { useState, useRef, useCallback } from 'react'
import {
  Upload, FileText, Trash2, CheckCircle, AlertCircle,
  Database, CloudUpload, X, Eye
} from 'lucide-react'
import Papa from 'papaparse'
import toast from 'react-hot-toast'
import { customersApi } from '../api/api'

const REQUIRED_HEADERS = ['name', 'email', 'phone', 'last_purchase_date', 'purchase_count', 'total_spend', 'channel']
const VALID_CHANNELS = ['email', 'sms', 'whatsapp']

function validateRow(row, index) {
  const errors = []
  if (!row.name?.trim()) errors.push(`Row ${index + 1}: name is required`)
  if (!row.last_purchase_date) errors.push(`Row ${index + 1}: last_purchase_date is required`)
  else if (isNaN(new Date(row.last_purchase_date).getTime())) errors.push(`Row ${index + 1}: invalid date format`)
  if (row.purchase_count === undefined || row.purchase_count === '') errors.push(`Row ${index + 1}: purchase_count is required`)
  else if (isNaN(parseInt(row.purchase_count, 10))) errors.push(`Row ${index + 1}: purchase_count must be a number`)
  if (row.total_spend === undefined || row.total_spend === '') errors.push(`Row ${index + 1}: total_spend is required`)
  else if (isNaN(parseFloat(row.total_spend))) errors.push(`Row ${index + 1}: total_spend must be a number`)
  if (row.channel && !VALID_CHANNELS.includes(row.channel.toLowerCase())) {
    errors.push(`Row ${index + 1}: channel must be email, sms, or whatsapp`)
  }
  return errors
}

export default function DataUpload() {
  const [isDragOver, setIsDragOver] = useState(false)
  const [parsedData, setParsedData] = useState(null)
  const [validationErrors, setValidationErrors] = useState([])
  const [fileName, setFileName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [loadingSample, setLoadingSample] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)
  const fileInputRef = useRef(null)

  function processCSV(file) {
    if (!file || (!file.type.includes('csv') && !file.name.endsWith('.csv'))) {
      toast.error('Please upload a valid CSV file')
      return
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = results.meta.fields?.map(h => h.trim().toLowerCase()) || []

        // Check required headers
        const missingHeaders = REQUIRED_HEADERS.filter(h => !headers.includes(h))
        if (missingHeaders.length > 0) {
          toast.error(`Missing required columns: ${missingHeaders.join(', ')}`)
          setParsedData(null)
          setValidationErrors([`Missing columns: ${missingHeaders.join(', ')}`])
          return
        }

        // Validate rows
        const allErrors = []
        results.data.forEach((row, i) => {
          const errs = validateRow(row, i)
          allErrors.push(...errs)
        })

        setValidationErrors(allErrors)
        setParsedData(results.data)
        setFileName(file.name)

        if (allErrors.length === 0) {
          toast.success(`Parsed ${results.data.length} rows — ready to upload`)
        } else {
          toast(`⚠️ ${allErrors.length} validation warning(s) found`, { icon: '⚠️' })
        }
      },
      error: (err) => {
        toast.error('Failed to parse CSV: ' + err.message)
      }
    })
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) processCSV(file)
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false)
  }, [])

  const handleFileInput = (e) => {
    const file = e.target.files[0]
    if (file) processCSV(file)
    e.target.value = ''
  }

  async function handleUpload() {
    if (!parsedData || parsedData.length === 0) return
    setUploading(true)
    try {
      const result = await customersApi.upload(parsedData)
      toast.success(`Successfully uploaded ${result.inserted} customers${result.updated > 0 ? ` (${result.updated} updated)` : ''}`)
      setParsedData(null)
      setFileName('')
      setValidationErrors([])
    } catch (err) {
      toast.error(err.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  async function handleLoadSample() {
    setLoadingSample(true)
    try {
      const result = await customersApi.loadSample()
      toast.success(result.message || 'Sample data loaded!')
    } catch (err) {
      toast.error(err.message || 'Failed to load sample data')
    } finally {
      setLoadingSample(false)
    }
  }

  async function handleDeleteAll() {
    setDeleting(true)
    try {
      await customersApi.deleteAll()
      toast.success('All customers deleted')
      setParsedData(null)
      setFileName('')
      setValidationErrors([])
    } catch (err) {
      toast.error(err.message || 'Failed to delete customers')
    } finally {
      setDeleting(false)
      setShowConfirmDelete(false)
    }
  }

  const clearFile = () => {
    setParsedData(null)
    setFileName('')
    setValidationErrors([])
  }

  const previewRows = parsedData ? parsedData.slice(0, 5) : []
  const previewHeaders = parsedData && parsedData.length > 0 ? Object.keys(parsedData[0]) : []

  return (
    <div className="space-y-6 animate-slide-up max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Upload Customer Data</h1>
          <p className="page-subtitle">Import CSV data or load sample data to get started</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            className="btn-secondary"
            onClick={handleLoadSample}
            disabled={loadingSample}
          >
            <Database size={15} />
            {loadingSample ? 'Loading...' : 'Load Sample Data'}
          </button>
          <button
            className="btn-danger"
            onClick={() => setShowConfirmDelete(true)}
          >
            <Trash2 size={15} />
            Clear All Customers
          </button>
        </div>
      </div>

      {/* CSV Format Guide */}
      <div className="card p-4 border border-indigo-100 bg-indigo-50">
        <div className="flex items-start gap-3">
          <FileText size={18} className="text-indigo-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-indigo-800 mb-1">Required CSV Columns</p>
            <code className="text-xs text-indigo-700 bg-indigo-100 px-3 py-1.5 rounded-lg block font-mono">
              name, email, phone, last_purchase_date, purchase_count, total_spend, channel
            </code>
            <p className="text-xs text-indigo-600 mt-1.5">
              <strong>channel</strong> must be: email, sms, or whatsapp &nbsp;|&nbsp;
              <strong>last_purchase_date</strong> format: YYYY-MM-DD &nbsp;|&nbsp;
              <strong>total_spend</strong> in decimal (e.g. 1250.50)
            </p>
          </div>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        className={`drop-zone ${isDragOver ? 'drag-over' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !parsedData && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={handleFileInput}
        />

        {parsedData ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center">
              <CheckCircle size={28} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-base font-semibold text-gray-800">{fileName}</p>
              <p className="text-sm text-gray-500">{parsedData.length} rows parsed</p>
            </div>
            <button
              className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1 mt-1"
              onClick={(e) => { e.stopPropagation(); clearFile() }}
            >
              <X size={14} /> Remove file
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className={`w-14 h-14 ${isDragOver ? 'bg-indigo-100' : 'bg-gray-100'} rounded-2xl flex items-center justify-center transition-colors`}>
              <CloudUpload size={28} className={isDragOver ? 'text-indigo-600' : 'text-gray-400'} />
            </div>
            <div>
              <p className="text-base font-semibold text-gray-700">
                {isDragOver ? 'Drop your CSV file here' : 'Drag & drop your CSV file here'}
              </p>
              <p className="text-sm text-gray-400 mt-0.5">or click to browse</p>
            </div>
            <button
              className="btn-primary"
              onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click() }}
            >
              <Upload size={15} /> Browse Files
            </button>
          </div>
        )}
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="card p-4 border border-red-100 bg-red-50">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle size={16} className="text-red-500" />
            <p className="text-sm font-semibold text-red-700">
              {validationErrors.length} validation warning(s)
            </p>
          </div>
          <ul className="space-y-1 max-h-32 overflow-y-auto">
            {validationErrors.slice(0, 10).map((err, i) => (
              <li key={i} className="text-xs text-red-600 flex items-center gap-1.5">
                <span className="w-1 h-1 bg-red-400 rounded-full flex-shrink-0" />
                {err}
              </li>
            ))}
            {validationErrors.length > 10 && (
              <li className="text-xs text-red-500 font-medium">
                ... and {validationErrors.length - 10} more warnings
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Preview Table */}
      {parsedData && parsedData.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Eye size={16} className="text-gray-500" />
            <h3 className="section-title">Preview (First 5 Rows)</h3>
            <span className="text-xs text-gray-400 ml-auto">{parsedData.length} total rows</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {previewHeaders.map(h => (
                    <th key={h} className="table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, i) => (
                  <tr key={i} className="table-row-hover border-b border-gray-50">
                    {previewHeaders.map(h => (
                      <td key={h} className="table-cell truncate max-w-[150px]">{row[h] || '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end mt-4 pt-4 border-t border-gray-100">
            <button
              className="btn-primary"
              onClick={handleUpload}
              disabled={uploading || parsedData.length === 0}
            >
              {uploading ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Uploading...</>
              ) : (
                <><Upload size={15} /> Confirm Upload ({parsedData.length} customers)</>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {showConfirmDelete && (
        <div className="modal-overlay" onClick={() => setShowConfirmDelete(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                <Trash2 size={20} className="text-red-500" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Delete All Customers?</h3>
                <p className="text-sm text-gray-500">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-5">
              All customer records, RFM scores, and segment assignments will be permanently deleted.
            </p>
            <div className="flex gap-3 justify-end">
              <button className="btn-secondary" onClick={() => setShowConfirmDelete(false)}>Cancel</button>
              <button className="btn-danger" onClick={handleDeleteAll} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete All'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
