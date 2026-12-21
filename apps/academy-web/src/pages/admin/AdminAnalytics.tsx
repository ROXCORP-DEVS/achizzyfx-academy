import { TrendingUp, Users, BookOpen, Trophy, BarChart3 } from 'lucide-react'

export function AdminAnalytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-[#93A29B]">Completion funnels, quiz scores, and discipline distributions</p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
          <BarChart3 className="h-5 w-5 text-[#D4AF37] mb-3" />
          <div className="text-2xl font-extrabold text-white">67%</div>
          <div className="text-xs text-[#93A29B]">Avg Completion Rate</div>
        </div>
        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
          <Trophy className="h-5 w-5 text-[#18B76B] mb-3" />
          <div className="text-2xl font-extrabold text-white">82%</div>
          <div className="text-xs text-[#93A29B]">Avg Quiz Score</div>
        </div>
        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
          <TrendingUp className="h-5 w-5 text-[#3B82F6] mb-3" />
          <div className="text-2xl font-extrabold text-white">89.3</div>
          <div className="text-xs text-[#93A29B]">Avg Discipline Score</div>
        </div>
        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
          <Users className="h-5 w-5 text-[#F0D98C] mb-3" />
          <div className="text-2xl font-extrabold text-white">156</div>
          <div className="text-xs text-[#93A29B]">Gates Passed Total</div>
        </div>
      </div>

      {/* Completion Funnel */}
      <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm">
        <h3 className="text-sm font-bold text-white mb-5">Phase Completion Funnel</h3>
        <div className="space-y-4">
          {[
            { phase: 'Phase 1: Foundation', enrolled: 2437, completed: 891, pct: 36.5 },
            { phase: 'Phase 2: Aegis Filter', enrolled: 891, completed: 312, pct: 35.0 },
            { phase: 'Phase 3: Live Execution', enrolled: 312, completed: 87, pct: 27.9 },
            { phase: 'Phase 4: Desk Pro', enrolled: 87, completed: 12, pct: 13.8 },
          ].map((row) => (
            <div key={row.phase}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-[#CFD9D4]">{row.phase}</span>
                <span className="text-[10px] font-mono text-[#93A29B]">{row.completed}/{row.enrolled} ({row.pct}%)</span>
              </div>
              <div className="h-3 rounded-full bg-[#12291F] overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F0D98C] transition-all" style={{ width: `${row.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Discipline Distribution */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm">
          <h3 className="text-sm font-bold text-white mb-4">Discipline Score Distribution</h3>
          <div className="space-y-2">
            {[
              { range: '95-100', count: 342, pct: 14, color: '#18B76B' },
              { range: '85-94', count: 891, pct: 36.5, color: '#3FE39C' },
              { range: '75-84', count: 654, pct: 26.8, color: '#D4AF37' },
              { range: '60-74', count: 389, pct: 16, color: '#F0D98C' },
              { range: 'Below 60', count: 161, pct: 6.6, color: '#EF4444' },
            ].map((row) => (
              <div key={row.range} className="flex items-center gap-3">
                <span className="w-16 text-[10px] font-mono text-[#93A29B] text-right">{row.range}</span>
                <div className="flex-1 h-6 rounded bg-[#12291F] overflow-hidden">
                  <div className="h-full rounded flex items-center px-2" style={{ width: `${row.pct}%`, backgroundColor: row.color + '30' }}>
                    <span className="text-[10px] font-bold" style={{ color: row.color }}>{row.count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm">
          <h3 className="text-sm font-bold text-white mb-4">Top Performers</h3>
          <div className="space-y-2">
            {[
              { name: 'Yusuf Abdullahi', rank: 'AEGIS_CERTIFIED', discipline: 96.1, xp: 1450 },
              { name: 'Blessing Eze', rank: 'RISK_GUARD', discipline: 91.7, xp: 640 },
              { name: 'Amina Kabir', rank: 'RISK_GUARD', discipline: 88.2, xp: 720 },
              { name: 'Ibrahim Musa', rank: 'CHART_SCOUT', discipline: 94.5, xp: 350 },
              { name: 'Chidi Okafor', rank: 'CHART_SCOUT', discipline: 85.0, xp: 290 },
            ].map((s, i) => (
              <div key={s.name} className="flex items-center gap-3 rounded-lg p-2 hover:bg-white/[0.02] transition-colors">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#d4af37]/10 text-[10px] font-bold text-[#D4AF37]">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium text-white">{s.name}</span>
                  <span className="ml-2 text-[10px] text-[#D4AF37]">{s.rank}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[#18B76B]">{s.discipline}</div>
                  <div className="text-[10px] text-[#93A29B]">{s.xp} XP</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
