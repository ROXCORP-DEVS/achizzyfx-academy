import { Users, BookOpen, Trophy, TrendingUp, ArrowUpRight } from 'lucide-react'

const STATS = [
  { label: 'Total Students', value: '2,437', change: '+12%', icon: Users, color: 'gold' },
  { label: 'Active This Week', value: '891', change: '+8%', icon: TrendingUp, color: 'emerald' },
  { label: 'Courses Published', value: '3', change: '+1', icon: BookOpen, color: 'blue' },
  { label: 'Gates Passed', value: '156', change: '+23%', icon: Trophy, color: 'gold' },
]

const RECENT_STUDENTS = [
  { name: 'Ibrahim Musa', email: 'ibrahim.musa@achizzyfx.com', tier: 'FREE_FOUNDATION', phase: 1, progress: '35%' },
  { name: 'Amina Kabir', email: 'amina.k@gmail.com', tier: 'IB_PRO', phase: 2, progress: '62%' },
  { name: 'Yusuf Abdullahi', email: 'yusuf.a@hotmail.com', tier: 'ELITE_DESK', phase: 3, progress: '78%' },
  { name: 'Fatima Bello', email: 'fatima.b@outlook.com', tier: 'IB_PRO', phase: 1, progress: '15%' },
  { name: 'Chidi Okafor', email: 'chidi.o@gmail.com', tier: 'FREE_FOUNDATION', phase: 1, progress: '48%' },
]

const PENDING_GATES = [
  { student: 'Amina Kabir', phase: 2, pair: 'XAU/USD', submitted: '2h ago' },
  { student: 'Chidi Okafor', phase: 1, pair: 'EUR/USD', submitted: '5h ago' },
]

export function AdminOverview() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Academy Overview</h1>
        <p className="text-sm text-[#93A29B]">Dashboard metrics and recent activity</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {STATS.map((stat) => {
          const Icon = stat.icon
          const colors: Record<string, string> = { gold: 'text-[#D4AF37]', emerald: 'text-[#18B76B]', blue: 'text-[#3B82F6]' }
          return (
            <div key={stat.label} className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-3">
                <Icon className={`h-5 w-5 ${colors[stat.color]}`} />
                <span className="flex items-center gap-0.5 text-[10px] font-bold text-[#18B76B]">
                  <ArrowUpRight className="h-3 w-3" /> {stat.change}
                </span>
              </div>
              <div className="text-2xl font-extrabold text-white">{stat.value}</div>
              <div className="text-xs text-[#93A29B] mt-1">{stat.label}</div>
            </div>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Students */}
        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
          <h3 className="text-sm font-bold text-white mb-4">Recent Students</h3>
          <div className="space-y-2">
            {RECENT_STUDENTS.map((s) => (
              <div key={s.email} className="flex items-center gap-3 rounded-lg p-2 hover:bg-white/[0.02] transition-colors">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#12291F] text-xs font-bold text-[#D4AF37]">
                  {s.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">{s.name}</div>
                  <div className="text-[10px] text-[#93A29B]">Phase {s.phase} · {s.progress}</div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                  s.tier === 'ELITE_DESK' ? 'bg-[#F0D98C]/15 text-[#F0D98C]' :
                  s.tier === 'IB_PRO' ? 'bg-[#D4AF37]/15 text-[#D4AF37]' :
                  'bg-[#18B76B]/15 text-[#18B76B]'
                }`}>{s.tier.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Gates */}
        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
          <h3 className="text-sm font-bold text-white mb-4">Pending Gate Reviews</h3>
          <div className="space-y-2">
            {PENDING_GATES.map((g) => (
              <div key={g.student} className="flex items-center gap-3 rounded-lg border border-[#D4AF37]/10 bg-[#D4AF37]/5 p-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4AF37]/10 text-xs font-bold text-[#D4AF37]">
                  {g.student.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white">{g.student}</div>
                  <div className="text-[10px] text-[#93A29B]">Phase {g.phase} · {g.pair} · {g.submitted}</div>
                </div>
                <button className="rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/25 px-3 py-1.5 text-[10px] font-bold text-[#D4AF37] hover:bg-[#D4AF37]/20 transition-colors">
                  Review
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
