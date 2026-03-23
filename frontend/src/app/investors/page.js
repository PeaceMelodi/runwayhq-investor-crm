'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '../lib/api'
import Navbar from '../components/Navbar'
import { Plus, Search, ChevronRight, Trash2, X } from 'lucide-react'

const STAGES = ['Contacted', 'Meeting Scheduled', 'Pitch Done', 'Term Sheet', 'Closed Won', 'Closed Lost']

const STAGE_COLORS = {
  'Contacted': 'bg-slate-100 text-slate-600',
  'Meeting Scheduled': 'bg-blue-100 text-blue-700',
  'Pitch Done': 'bg-purple-100 text-purple-700',
  'Term Sheet': 'bg-amber-100 text-amber-700',
  'Closed Won': 'bg-emerald-100 text-emerald-700',
  'Closed Lost': 'bg-red-100 text-red-600',
}

const formatMoney = (n) => {
  if (!n) return '—'
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`
  return `$${n}`
}

function DeleteModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center px-4 z-50" style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}>
      <div className="bg-white rounded-2xl border border-slate-200 p-7 w-full max-w-xs shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-4">
          <Trash2 size={20} className="text-red-500" />
        </div>
        <h2 className="font-bold text-base text-center text-slate-900 mb-2">Delete Investor</h2>
        <p className="text-slate-500 text-sm text-center mb-6">Are you sure? All notes for this investor will also be deleted.</p>
        <button onClick={onConfirm} className="w-full bg-red-500 hover:bg-red-400 text-white font-semibold py-2.5 rounded-xl transition text-sm mb-2">Yes, Delete</button>
        <button onClick={onCancel} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-2.5 rounded-xl transition text-sm">Cancel</button>
      </div>
    </div>
  )
}

function AddInvestorModal({ onClose, onSaved, token }) {
  const [form, setForm] = useState({ name: '', firm: '', email: '', linkedin: '', stage: 'Contacted', amount: '', committed: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/api/investors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...form, amount: Number(form.amount) || 0, committed: Number(form.committed) || 0 })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message); return }
      onSaved()
      onClose()
    } catch { setError('Failed to save') }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center px-4 z-50" style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}>
      <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-slate-900">Add Investor</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition"><X size={18} /></button>
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2.5 rounded-lg mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1.5">Name *</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Sarah Chen" required className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1.5">Firm</label>
              <input value={form.firm} onChange={e => setForm({ ...form, firm: e.target.value })} placeholder="Sequoia Capital" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1.5">Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="sarah@sequoia.com" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1.5">Stage</label>
              <select value={form.stage} onChange={e => setForm({ ...form, stage: e.target.value })} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1.5">Target Amount ($)</label>
              <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="500000" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1.5">Committed ($)</label>
              <input type="number" value={form.committed} onChange={e => setForm({ ...form, committed: e.target.value })} placeholder="0" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1.5">LinkedIn URL</label>
            <input value={form.linkedin} onChange={e => setForm({ ...form, linkedin: e.target.value })} placeholder="https://linkedin.com/in/sarahchen" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-xl transition text-sm disabled:opacity-50">
            {loading ? 'Saving...' : 'Add Investor'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function Investors() {
  const router = useRouter()
  const [investors, setInvestors] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStage, setFilterStage] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null') : null

  useEffect(() => {
    if (!user || !token) { router.push('/login'); return }
    fetchInvestors()
  }, [search, filterStage])

  const fetchInvestors = async () => {
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (filterStage) params.append('stage', filterStage)
      const res = await fetch(`${API_URL}/api/investors?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      setInvestors(data)
    } catch {}
    finally { setLoading(false) }
  }

  const handleDeleteConfirm = async () => {
    try {
      await fetch(`${API_URL}/api/investors/${deleteId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      setInvestors(investors.filter(i => i._id !== deleteId))
    } catch {}
    finally { setDeleteId(null) }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {deleteId && <DeleteModal onConfirm={handleDeleteConfirm} onCancel={() => setDeleteId(null)} />}
      {showAdd && <AddInvestorModal token={token} onClose={() => setShowAdd(false)} onSaved={fetchInvestors} />}

      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Investors</h1>
            <p className="text-slate-500 text-sm mt-0.5">{investors.length} tracked</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2.5 rounded-xl transition text-sm"
          >
            <Plus size={16} />
            Add Investor
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, firm or email..."
              className="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
            />
          </div>
          <select
            value={filterStage}
            onChange={e => setFilterStage(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-slate-600 flex-shrink-0"
          >
            <option value="">All Stages</option>
            {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {loading && <p className="text-slate-400 text-sm animate-pulse">Loading investors...</p>}

        {!loading && investors.length === 0 && (
          <div className="text-center py-20">
            <p className="text-slate-400 text-sm mb-4">No investors found</p>
            <button onClick={() => setShowAdd(true)} className="text-emerald-600 font-medium text-sm hover:underline">Add your first investor</button>
          </div>
        )}

        {/* Table */}
        {investors.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-3 border-b border-slate-100 bg-slate-50">
              <div className="col-span-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Investor</div>
              <div className="col-span-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Stage</div>
              <div className="col-span-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Target</div>
              <div className="col-span-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Committed</div>
              <div className="col-span-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Follow-up</div>
              <div className="col-span-1"></div>
            </div>

            {investors.map((inv, idx) => (
              <div
                key={inv._id}
                className={`grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-slate-50 transition ${idx !== investors.length - 1 ? 'border-b border-slate-100' : ''}`}
              >
                <div className="col-span-10 sm:col-span-3">
                  <p className="font-medium text-sm text-slate-900">{inv.name}</p>
                  {inv.firm && <p className="text-xs text-slate-400 mt-0.5">{inv.firm}</p>}
                </div>
                <div className="hidden sm:block col-span-2">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STAGE_COLORS[inv.stage]}`}>
                    {inv.stage}
                  </span>
                </div>
                <div className="hidden sm:block col-span-2">
                  <span className="text-sm text-slate-700 font-medium">{formatMoney(inv.amount)}</span>
                </div>
                <div className="hidden sm:block col-span-2">
                  <span className="text-sm text-emerald-600 font-medium">{formatMoney(inv.committed)}</span>
                </div>
                <div className="hidden sm:block col-span-2">
                  {inv.followUpDate ? (
                    <span className={`text-xs font-medium ${new Date(inv.followUpDate) < new Date() && !inv.followUpSent ? 'text-red-500' : 'text-slate-500'}`}>
                      {new Date(inv.followUpDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-300">—</span>
                  )}
                </div>
                <div className="col-span-2 sm:col-span-1 flex items-center justify-end gap-1">
                  <button onClick={() => setDeleteId(inv._id)} className="w-7 h-7 bg-red-50 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-100 transition">
                    <Trash2 size={13} />
                  </button>
                  <Link href={`/investors/${inv._id}`} className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}