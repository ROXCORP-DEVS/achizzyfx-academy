import { useState } from 'react'
import { Search, Filter, Shield, Award } from 'lucide-react'

const STUDENTS = [
  { id: '1', name: 'Ibrahim Musa', email: 'ibrahim.musa@achizzyfx.com', tier: 'FREE_FOUNDATION', phase: 1, discipline: 94.5, xp: 350, joined: '2026-12-01', ibVerified: false },
  { id: '2', name: 'Amina Kabir', email: 'amina.k@gmail.com', tier: 'IB_PRO', phase: 2, discipline: 88.2, xp: 720, joined: '2026-11-15', ibVerified: true },
  { id: '3', name: 'Yusuf Abdullahi', email: 'yusuf.a@hotmail.com', tier: 'ELITE_DESK', phase: 3, discipline: 96.1, xp: 1450, joined: '2026-10-20', ibVerified: true },
  { id: '4', name: 'Fatima Bello', email: 'fatima.b@outlook.com', tier: 'IB_PRO', phase: 1, discipline: 72.3, xp: 180, joined: '2026-12-10', ibVerified: true },
  { id: '5', name: 'Chidi Okafor', email: 'chidi.o@gmail.com', tier: 'FREE_FOUNDATION', phase: 1, discipline: 85.0, xp: 290, joined: '2026-12-05', ibVerified: false },
  { id: '6', name: 'Blessing Eze', email: 'blessing.e@yahoo.com', tier: 'IB_PRO', phase: 2, discipline: 91.7, xp: 640, joined: '2026-11-22', ibVerified: true },
]

export function AdminStudents() {
  const [search, setSearch] = useState('')
  const [tierFilter, setTierFilter] = useState('ALL')

  const filtered = STUDENTS.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase())
    const matchTier = tierFilter === 'ALL' || s.tier === tierFilter
    return matchSearch && matchTier
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Student Management</h1>
        <p className="text-sm text-[#93A29B]">View and manage student accounts, tiers, and entitlements</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#93A29B]" />
          <input
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#93A29B] focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40"
          />
        </div>
        <div className="flex gap-2">
          {['ALL', 'FREE_FOUNDATION', 'IB_PRO', 'ELITE_DESK'].map((tier) => (
            <button
              key={tier}
              onClick={() => setTierFilter(tier)}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                tierFilter === tier ? 'bg-[#d4af37]/10 text-[#D4AF37] border border-[#d4af37]/25' : 'text-[#93A29B] hover:text-white border border-transparent'
              }`}
            >
              {tier === 'ALL' ? 'All' : tier.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#d4af37]/10">
                <th className="px-4 py-3 text-left text-[10px] font-bold text-[#93A29B] tracking-wider">STUDENT</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold text-[#93A29B] tracking-wider">TIER</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold text-[#93A29B] tracking-wider">PHASE</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold text-[#93A29B] tracking-wider">DISCIPLINE</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold text-[#93A29B] tracking-wider">XP</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold text-[#93A29B] tracking-wider">IB</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-b border-[#d4af37]/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#12291F] text-xs font-bold text-[#D4AF37]">
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-white">{s.name}</div>
                        <div className="text-[10px] text-[#93A29B]">{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      s.tier === 'ELITE_DESK' ? 'bg-[#F0D98C]/15 text-[#F0D98C]' :
                      s.tier === 'IB_PRO' ? 'bg-[#D4AF37]/15 text-[#D4AF37]' :
                      'bg-[#18B76B]/15 text-[#18B76B]'
                    }`}>{s.tier.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-[#CFD9D4]">{s.phase}/4</td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${s.discipline >= 90 ? 'text-[#18B76B]' : s.discipline >= 75 ? 'text-[#D4AF37]' : 'text-[#EF4444]'}`}>
                      {s.discipline}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-[#CFD9D4]">{s.xp.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    {s.ibVerified ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-[#18B76B]"><Shield className="h-3 w-3" /> Verified</span>
                    ) : (
                      <span className="text-[10px] text-[#93A29B]">Not linked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
