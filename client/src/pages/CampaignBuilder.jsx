import { useState, useRef, useEffect } from 'react'
import {
  Megaphone, Mail, MessageSquare, Phone, Send, Save,
  Eye, Tag, CheckCircle, AlertCircle, X, Users
} from 'lucide-react'
import toast from 'react-hot-toast'
import { campaignsApi, segmentsApi } from '../api/api'

const SEGMENTS = ['All', 'Champions', 'Loyal Customers', 'At Risk', 'Needs Attention', 'Lost']
const CHANNELS = ['email', 'sms', 'whatsapp']

const CHANNEL_ICONS = {
  email: Mail,
  sms: MessageSquare,
  whatsapp: Phone,
}

const MERGE_TAGS = [
  { tag: '{{name}}', label: 'Customer Name', sample: 'Aarav Sharma' },
  { tag: '{{segment}}', label: 'Segment', sample: 'Champions' },
  { tag: '{{last_purchase}}', label: 'Last Purchase', sample: '2024-05-15' },
  { tag: '{{discount_code}}', label: 'Discount Code', sample: 'SAVE20' },
]

const SAMPLE_CUSTOMER = {
  name: 'Aarav Sharma',
  segment: 'Champions',
  last_purchase: '2024-05-15',
  discount_code: 'SAVE20',
}

function renderPreview(body, channel) {
  let text = body
  MERGE_TAGS.forEach(({ tag, sample }) => {
    text = text.split(tag).join(sample)
  })
  return text
}

function SuccessModal({ campaign, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-emerald-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-1">Campaign Sent!</h3>
          <p className="text-sm text-gray-500 mb-5">Your campaign was delivered successfully.</p>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="bg-indigo-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Sent To</p>
              <p className="text-2xl font-bold text-indigo-900">{campaign.sent_count}</p>
              <p className="text-xs text-indigo-600">customers</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">Open Rate</p>
              <p className="text-2xl font-bold text-emerald-900">{campaign.open_rate}%</p>
              <p className="text-xs text-emerald-600">estimated</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-3 text-left mb-5">
            <p className="text-xs text-gray-500 mb-1">Campaign Details</p>
            <p className="text-sm font-semibold text-gray-800">{campaign.name}</p>
            <p className="text-xs text-gray-500 mt-0.5 capitalize">
              {campaign.channel} → {campaign.segment_target}
            </p>
          </div>

          <button className="btn-primary w-full justify-center" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CampaignBuilder() {
  const [form, setForm] = useState({
    name: '',
    segment_target: 'All',
    channel: 'email',
    subject: '',
    body: '',
  })
  const [saving, setSaving] = useState(false)
  const [sending, setSending] = useState(false)
  const [successCampaign, setSuccessCampaign] = useState(null)
  const [segmentCounts, setSegmentCounts] = useState({})
  const bodyRef = useRef(null)

  useEffect(() => {
    loadSegmentCounts()
  }, [])

  async function loadSegmentCounts() {
    try {
      const data = await segmentsApi.getSummary()
      const counts = {}
      if (data.segments) {
        Object.entries(data.segments).forEach(([name, v]) => {
          counts[name] = v.count
        })
      }
      counts['All'] = data.total || 0
      setSegmentCounts(counts)
    } catch {}
  }

  function setField(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function insertMergeTag(tag) {
    const textarea = bodyRef.current
    if (!textarea) return
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const before = form.body.slice(0, start)
    const after = form.body.slice(end)
    const newBody = before + tag + after
    setField('body', newBody)
    setTimeout(() => {
      textarea.selectionStart = textarea.selectionEnd = start + tag.length
      textarea.focus()
    }, 0)
  }

  function validate() {
    if (!form.name.trim()) { toast.error('Campaign name is required'); return false }
    if (!form.body.trim()) { toast.error('Message body is required'); return false }
    if (form.channel === 'email' && !form.subject.trim()) { toast.error('Subject is required for email campaigns'); return false }
    return true
  }

  async function handleSaveDraft() {
    if (!validate()) return
    setSaving(true)
    try {
      await campaignsApi.create({ ...form, status: 'draft' })
      toast.success('Campaign saved as draft')
      resetForm()
    } catch (err) {
      toast.error(err.message || 'Failed to save draft')
    } finally {
      setSaving(false)
    }
  }

  async function handleSend() {
    if (!validate()) return
    setSending(true)
    try {
      // Calculate sent_count
      const segmentCount = segmentCounts[form.segment_target] || 0
      const openRate = Math.round((Math.random() * 30 + 25) * 10) / 10

      const result = await campaignsApi.create({
        ...form,
        status: 'sent',
        sent_count: segmentCount,
        open_rate: openRate,
      })

      setSuccessCampaign(result.campaign)
      resetForm()
    } catch (err) {
      toast.error(err.message || 'Failed to send campaign')
    } finally {
      setSending(false)
    }
  }

  function resetForm() {
    setForm({ name: '', segment_target: 'All', channel: 'email', subject: '', body: '' })
  }

  const previewText = renderPreview(form.body, form.channel)
  const charCount = form.body.length
  const isSMSOver = form.channel === 'sms' && charCount > 160

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="page-title">Campaign Builder</h1>
        <p className="page-subtitle">Create and send personalized campaigns to customer segments</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        {/* Form — left 3 cols */}
        <div className="xl:col-span-3 space-y-4">

          {/* Campaign Name */}
          <div className="card p-5 space-y-4">
            <h3 className="section-title">Campaign Details</h3>

            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5 block">
                Campaign Name *
              </label>
              <input
                id="campaign-name"
                type="text"
                className="input-field"
                placeholder="e.g. Summer Re-engagement Drive"
                value={form.name}
                onChange={e => setField('name', e.target.value)}
              />
            </div>

            {/* Target Segment */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5 block">
                Target Segment
              </label>
              <select
                id="campaign-segment"
                className="input-field"
                value={form.segment_target}
                onChange={e => setField('segment_target', e.target.value)}
              >
                {SEGMENTS.map(seg => (
                  <option key={seg} value={seg}>
                    {seg} {segmentCounts[seg] !== undefined ? `(${segmentCounts[seg]} customers)` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Channel Tabs */}
          <div className="card p-5 space-y-4">
            <h3 className="section-title">Channel</h3>
            <div className="flex gap-2 p-1 bg-gray-100 rounded-xl w-fit">
              {CHANNELS.map(ch => {
                const Icon = CHANNEL_ICONS[ch]
                return (
                  <button
                    key={ch}
                    id={`channel-${ch}`}
                    onClick={() => setField('channel', ch)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 capitalize ${
                      form.channel === ch
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon size={15} />
                    {ch.charAt(0).toUpperCase() + ch.slice(1)}
                  </button>
                )
              })}
            </div>

            {/* Subject — Email only */}
            {form.channel === 'email' && (
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5 block">
                  Subject Line *
                </label>
                <input
                  id="campaign-subject"
                  type="text"
                  className="input-field"
                  placeholder="e.g. We miss you! Here's something special 🎁"
                  value={form.subject}
                  onChange={e => setField('subject', e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Message Body */}
          <div className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="section-title">Message Body *</h3>
              {form.channel === 'sms' && (
                <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${isSMSOver ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                  {charCount}/160 chars
                </span>
              )}
            </div>

            {/* Merge Tag Buttons */}
            <div className="flex flex-wrap gap-1.5">
              <span className="text-xs text-gray-400 flex items-center gap-1 mr-1">
                <Tag size={12} /> Insert:
              </span>
              {MERGE_TAGS.map(({ tag, label }) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => insertMergeTag(tag)}
                  className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-2.5 py-1 rounded-lg font-mono transition-colors"
                  title={`Insert ${label}`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <textarea
              ref={bodyRef}
              id="campaign-body"
              rows={7}
              className={`input-field resize-none font-mono text-sm ${isSMSOver ? 'border-red-300 focus:ring-red-400' : ''}`}
              placeholder={`Write your message here...\n\nHi {{name}},\n\nWe noticed you're one of our {{segment}} customers and wanted to reach out...\n\nUse code {{discount_code}} for an exclusive discount!`}
              value={form.body}
              onChange={e => setField('body', e.target.value)}
            />

            {isSMSOver && (
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle size={14} />
                <span className="text-xs font-medium">
                  SMS messages over 160 characters will be split into multiple messages
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <button
              id="btn-save-draft"
              className="btn-secondary"
              onClick={handleSaveDraft}
              disabled={saving || sending}
            >
              {saving ? (
                <><span className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" /> Saving...</>
              ) : (
                <><Save size={15} /> Save as Draft</>
              )}
            </button>
            <button
              id="btn-send-campaign"
              className="btn-primary"
              onClick={handleSend}
              disabled={saving || sending}
            >
              {sending ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Sending...</>
              ) : (
                <><Send size={15} /> Send Campaign</>
              )}
            </button>
          </div>
        </div>

        {/* Preview Panel — right 2 cols */}
        <div className="xl:col-span-2 space-y-4">
          <div className="card p-5 sticky top-0">
            <div className="flex items-center gap-2 mb-4">
              <Eye size={16} className="text-gray-500" />
              <h3 className="section-title">Live Preview</h3>
            </div>

            {/* Device mockup */}
            <div className={`rounded-2xl overflow-hidden border-2 ${
              form.channel === 'email' ? 'border-indigo-100' :
              form.channel === 'sms' ? 'border-gray-200' :
              'border-green-200'
            }`}>
              {/* Preview header */}
              <div className={`px-4 py-3 flex items-center gap-2 ${
                form.channel === 'email' ? 'bg-indigo-50' :
                form.channel === 'sms' ? 'bg-gray-50' :
                'bg-green-50'
              }`}>
                {(() => {
                  const Icon = CHANNEL_ICONS[form.channel]
                  return <Icon size={15} className={
                    form.channel === 'email' ? 'text-indigo-600' :
                    form.channel === 'sms' ? 'text-gray-600' :
                    'text-green-600'
                  } />
                })()}
                <span className="text-xs font-semibold text-gray-700 capitalize">{form.channel} Preview</span>
                <span className="ml-auto text-xs text-gray-400">To: {form.segment_target}</span>
              </div>

              {/* Email subject */}
              {form.channel === 'email' && form.subject && (
                <div className="px-4 py-2 border-b border-gray-100 bg-white">
                  <p className="text-xs text-gray-400 mb-0.5">Subject</p>
                  <p className="text-sm font-semibold text-gray-800">{form.subject}</p>
                </div>
              )}

              {/* Body */}
              <div className="p-4 bg-white min-h-[180px]">
                {previewText ? (
                  <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {previewText}
                  </p>
                ) : (
                  <p className="text-sm text-gray-300 italic">
                    Your message will appear here...
                  </p>
                )}
              </div>

              {/* Sample customer info */}
              <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100">
                <p className="text-xs text-gray-400">Preview for sample customer:</p>
                <p className="text-xs font-medium text-gray-600 mt-0.5">
                  {SAMPLE_CUSTOMER.name} · {SAMPLE_CUSTOMER.segment}
                </p>
              </div>
            </div>

            {/* Merge tag reference */}
            <div className="mt-4 p-3 bg-gray-50 rounded-xl">
              <p className="text-xs font-semibold text-gray-500 mb-2">Available Merge Tags</p>
              <div className="space-y-1.5">
                {MERGE_TAGS.map(({ tag, label, sample }) => (
                  <div key={tag} className="flex items-center justify-between">
                    <span className="text-xs font-mono text-indigo-700">{tag}</span>
                    <span className="text-xs text-gray-400">{label}</span>
                    <span className="text-xs text-gray-500 font-medium">{sample}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Segment audience size */}
            {segmentCounts[form.segment_target] !== undefined && (
              <div className="mt-3 p-3 bg-blue-50 rounded-xl flex items-center gap-2">
                <Users size={15} className="text-blue-600" />
                <p className="text-xs text-blue-700">
                  <strong>{segmentCounts[form.segment_target]}</strong> customers will receive this message
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {successCampaign && (
        <SuccessModal
          campaign={successCampaign}
          onClose={() => setSuccessCampaign(null)}
        />
      )}
    </div>
  )
}
