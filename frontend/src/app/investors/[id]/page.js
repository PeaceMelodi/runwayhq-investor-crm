'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '../../lib/api'
import Navbar from '../../components/Navbar'
import { ArrowLeft, Trash2, Plus, ExternalLink, Save, X } from 'lucide-react'

const STAGES = ['Contacted', 'Meeting Scheduled', 'Pitch Done', 'Term Sheet', 'Closed Won', 'Closed Lost']

const STAGE_COLORS = {
  'Contacted': 'bg-slate-100 text-slate-600',
  'Meeting Scheduled': 'bg-blue-100 text-blue-700',
  'Pitch Done': 'bg-purple-100 text-purple-700',
  'Term Sheet': 'bg-amber-100 text-amber-700',
  'Closed Won': 'bg-emerald-100 text-emerald-700',
  'Closed Lost': 'bg-red-100 text-red-600',
}

function DeleteModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center px-4 z-50" style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}>
      <div className="bg-white rounded-2xl border border-slate-200 p-7 w-full max-w-xs shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-4">
          <Trash2 size={20} className="text-red-500" />
        </div>
        <h2 className="font-bold text-base text-center text-slate-900 mb-2">Delete Note</h2>
        <p className="text-slate-500 text-sm text-center mb-6">Are you sure you want to delete this note?</p>
        <button onClick={onConfirm} className="w-full bg-red-500 hover:bg-red-400 text-white font-semibold py-2.5 rounded-xl transition text-sm mb-2">Yes, Delete</button>
        <button onClick={onCancel} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-2.5 rounded-xl transition text-sm">Cancel</button>
      </div>
    </div>
  )
}

export default function InvestorDetail() {
  const router = useRouter()
  const params = useParams()
  const id = params.id

  const [investor, setInvestor] = useState(null)
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleteNoteId, setDeleteNoteId] = useState(null)
  const [showNoteForm, setShowNoteForm] = useState(false)
  const [noteForm, setNoteForm] = useState({ content: '', meetingDate: '' })
  const [noteLoading, setNoteLoading] = useState(false)
  const [editForm, setEditForm] = useState(null)

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null') : null

  useEffect(() => {
    if (!user || !token) { router.push('/login'); return }
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [invRes, notesRes] = await Promise.all([
        fetch(`${API_URL}/api/investors/${id}`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_URL}/api/notes/${id}`, { headers: { 'Authorization': `Bearer ${token}` } }),
      ])
      const invData = await invRes.json()
      const notesData = await notesRes.json()
      setInvestor(invData)
      setEditForm({
        name: invData.name,
        firm: invData.firm || '',
        email: invData.email || '',
        linkedin: invData.linkedin || '',
        stage: invData.stage,
        amount: invData.amount || '',
        committed: invData.committed || '',
        followUpDate: invData.followUpDate ? invData.followUpDate.split('T')[0] : '',
      })
      setNotes(notesData)
    } catch {}
    finally { setLoading(false) }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch(`${API_URL}/api/investors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          ...editForm,
          amount: Number(editForm.amount) || 0,
          committed: Number(editForm.committed) || 0,
          followUpDate: editForm.followUpDate ? new Date(editForm.followUpDate).toISOString() : null,
          followUpSent: editForm.followUpDate !== investor.followUpDate?.split('T')[0] ? false : investor.followUpSent,
        })
      })
      const data = await res.json()
      setInvestor(data)
    } catch {}
    finally { setSaving(false) }
  }

  const handleAddNote = async (e) => {
    e.preventDefault()
    setNoteLoading(true)
    try {
      const res = await fetch(`${API_URL}/api/notes/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          content: noteForm.content,
          meetingDate: noteForm.meetingDate ? new Date(noteForm.meetingDate).toISOString() : null,
        })
      })
      const data = await res.json()
      setNotes([data, ...notes])
      setNoteForm({ content: '', meetingDate: '' })
      setShowNoteForm(false)
    } catch {}
    finally { setNoteLoading(false) }
  }

  const handleDeleteNote = async () => {
    try {
      await fetch(`${API_URL}/api/notes/${id}/${deleteNoteId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      setNotes(notes.filter(n => n._id !== deleteNoteId))
    } catch {}
    finally { setDeleteNoteId(null) }
  }

  if (loading) return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-slate-400 text-sm animate-pulse">Loading investor...</p>
      </div>
    </div>
  )

  if (!investor) return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-slate-400 text-sm">Investor not found.</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      {deleteNoteId && <DeleteModal onConfirm={handleDeleteNote} onCancel={() => setDeleteNoteId(null)} />}
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Back */}
        <Link href="/investors" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition mb-6">
          <ArrowLeft size={15} />
          Back to Investors
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left — Investor details */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">{investor.name}</h1>
                  {investor.firm && <p className="text-slate-500 text-sm mt-0.5">{investor.firm}</p>}
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0 ${STAGE_COLORS[investor.stage]}`}>
                  {investor.stage}
                </span>
              </div>

              {editForm && (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-500 block mb-1.5">Name</label>
                      <input value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-500 block mb-1.5">Firm</label>
                      <input value={editForm.firm} onChange={e => setEditForm({ ...editForm, firm: e.target.value })} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-500 block mb-1.5">Email</label>
                      <input type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-500 block mb-1.5">Stage</label>
                      <select value={editForm.stage} onChange={e => setEditForm({ ...editForm, stage: e.target.value })} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                        {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-500 block mb-1.5">Target ($)</label>
                      <input type="number" value={editForm.amount} onChange={e => setEditForm({ ...editForm, amount: e.target.value })} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-500 block mb-1.5">Committed ($)</label>
                      <input type="number" value={editForm.committed} onChange={e => setEditForm({ ...editForm, committed: e.target.value })} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-500 block mb-1.5">Follow-up Date</label>
                      <input type="date" value={editForm.followUpDate} onChange={e => setEditForm({ ...editForm, followUpDate: e.target.value })} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-500 block mb-1.5">LinkedIn</label>
                      <input value={editForm.linkedin} onChange={e => setEditForm({ ...editForm, linkedin: e.target.value })} placeholder="https://linkedin.com/in/..." className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-lg transition text-sm disabled:opacity-50">
                      <Save size={14} />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    {editForm.linkedin && (
                      <a href={editForm.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-blue-600 hover:underline">
                        <ExternalLink size={13} />
                        LinkedIn
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right — Meeting Notes */}
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-900 text-sm">Meeting Notes</h2>
                <button
                  onClick={() => setShowNoteForm(!showNoteForm)}
                  className="w-7 h-7 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 hover:bg-emerald-100 transition"
                >
                  {showNoteForm ? <X size={14} /> : <Plus size={14} />}
                </button>
              </div>

              {showNoteForm && (
                <form onSubmit={handleAddNote} className="flex flex-col gap-3 mb-4 pb-4 border-b border-slate-100">
                  <div>
                    <label className="text-xs font-medium text-slate-500 block mb-1.5">Note</label>
                    <textarea
                      value={noteForm.content}
                      onChange={e => setNoteForm({ ...noteForm, content: e.target.value })}
                      placeholder="What happened in this meeting..."
                      required
                      rows={3}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500 block mb-1.5">Meeting Date</label>
                    <input
                      type="date"
                      value={noteForm.meetingDate}
                      onChange={e => setNoteForm({ ...noteForm, meetingDate: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                  <button type="submit" disabled={noteLoading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 rounded-lg transition text-sm disabled:opacity-50">
                    {noteLoading ? 'Adding...' : 'Add Note'}
                  </button>
                </form>
              )}

              <div className="flex flex-col gap-3">
                {notes.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-4">No notes yet. Add your first meeting note.</p>
                )}
                {notes.map(note => (
                  <div key={note._id} className="bg-slate-50 rounded-lg p-3 relative group">
                    <button
                      onClick={() => setDeleteNoteId(note._id)}
                      className="absolute top-2 right-2 w-6 h-6 bg-red-50 rounded-md flex items-center justify-center text-red-400 opacity-0 group-hover:opacity-100 transition"
                    >
                      <Trash2 size={11} />
                    </button>
                    <p className="text-sm text-slate-700 leading-relaxed pr-6">{note.content}</p>
                    {note.meetingDate && (
                      <p className="text-xs text-slate-400 mt-2">
                        {new Date(note.meetingDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    )}
                    <p className="text-xs text-slate-300 mt-1">
                      Added {new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}