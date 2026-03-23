'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '../lib/api'
import Navbar from '../components/Navbar'
import { Users, TrendingUp, DollarSign, CheckCircle, ArrowRight } from 'lucide-react'

const STAGE_COLORS = {
  'Contacted': 'bg-slate-100 text-slate-600',
  'Meeting Scheduled': 'bg-blue-100 text-blue-700',
  'Pitch Done': 'bg-purple-100 text-purple-700',
  'Term Sheet': 'bg-amber-100 text-amber-700',
  'Closed Won': 'bg-emerald-100 text-emerald-700',
  'Closed Lost': 'bg-red-100 text-red-600',
}

const formatMoney = (n) => {
  if (!n) return '$0'
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`
  return `$${n}`
}

export default function Dashboard() {
  const router = useRouter()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null') : null

  useEffect(() => {
    if (!user || !token) { router.push('/login'); return }
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/api/investors/dashboard`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      setStats(data)
    } catch {}
    finally { setLoading(false) }
  }

  const STAGES = ['Contacted', 'Meeting Scheduled', 'Pitch Done', 'Term Sheet', 'Closed Won', 'Closed Lost']

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 text-sm mt-1">Here is your fundraising overview</p>
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm animate-pulse">Loading dashboard...</p>
        ) : (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                    <Users size={15} className="text-slate-600" />
                  </div>
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total</span>
                </div>
                <p className="text-3xl font-bold text-slate-900">{stats?.total || 0}</p>
                <p className="text-xs text-slate-400 mt-1">Investors tracked</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <CheckCircle size={15} className="text-emerald-600" />
                  </div>
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Won</span>
                </div>
                <p className="text-3xl font-bold text-emerald-600">{stats?.byStage?.['Closed Won'] || 0}</p>
                <p className="text-xs text-slate-400 mt-1">Closed deals</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                    <DollarSign size={15} className="text-blue-600" />
                  </div>
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Targeted</span>
                </div>
                <p className="text-3xl font-bold text-slate-900">{formatMoney(stats?.totalTargeted)}</p>
                <p className="text-xs text-slate-400 mt-1">Total raise target</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <TrendingUp size={15} className="text-emerald-600" />
                  </div>
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Committed</span>
                </div>
                <p className="text-3xl font-bold text-emerald-600">{formatMoney(stats?.totalCommitted)}</p>
                <p className="text-xs text-slate-400 mt-1">Total committed</p>
              </div>
            </div>

            {/* Pipeline breakdown */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-semibold text-slate-900">Pipeline Breakdown</h2>
                <Link href="/investors" className="flex items-center gap-1 text-sm text-emerald-600 hover:underline font-medium">
                  View all <ArrowRight size={14} />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {STAGES.map(stage => (
                  <div key={stage} className="text-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-2xl font-bold text-slate-900 mb-1">{stats?.byStage?.[stage] || 0}</p>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STAGE_COLORS[stage]}`}>
                      {stage}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress bar */}
            {stats?.totalTargeted > 0 && (
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-semibold text-slate-900">Fundraising Progress</h2>
                  <span className="text-sm font-semibold text-emerald-600">
                    {Math.round((stats.totalCommitted / stats.totalTargeted) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div
                    className="bg-emerald-500 h-3 rounded-full transition-all"
                    style={{ width: `${Math.min((stats.totalCommitted / stats.totalTargeted) * 100, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-xs text-slate-400">{formatMoney(stats.totalCommitted)} committed</span>
                  <span className="text-xs text-slate-400">{formatMoney(stats.totalTargeted)} target</span>
                </div>
              </div>
            )}

            {/* Empty state */}
            {stats?.total === 0 && (
              <div className="text-center py-16">
                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Users size={24} className="text-emerald-500" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">No investors yet</h3>
                <p className="text-slate-500 text-sm mb-5">Start tracking your fundraising pipeline</p>
                <Link
                  href="/investors"
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-2.5 rounded-lg transition text-sm"
                >
                  Add First Investor
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}