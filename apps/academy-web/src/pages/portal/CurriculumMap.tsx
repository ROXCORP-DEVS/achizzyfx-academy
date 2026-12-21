import { NavLink } from 'react-router-dom'
import { BookOpen, Lock, CheckCircle2, Circle, ArrowRight, Shield, Trophy, Zap } from 'lucide-react'

const PHASES = [
  {
    number: 1,
    title: 'Foundation & Risk Discipline',
    subtitle: 'Lot sizing, account preservation, and liquidity trap identification',
    status: 'in_progress',
    modules: [
      { id: 'm1', title: 'Institutional Lot Sizing & Account Preservation', lessons: 2, completed: 1, locked: false },
      { id: 'm2', title: 'High-Impact Macro Shock Protection', lessons: 2, completed: 0, locked: false },
      { id: 'm3', title: 'Checkpoint 1 — Boss Challenge Gate', lessons: 1, completed: 0, locked: false, isCheckpoint: true },
    ],
  },
  {
    number: 2,
    title: 'Aegis Filter System',
    subtitle: 'Multi-timeframe analysis, entry precision, and invalidation placement',
    status: 'locked',
    modules: [
      { id: 'm4', title: 'H4 Directional Bias Mapping', lessons: 3, completed: 0, locked: true },
      { id: 'm5', title: 'M15 Liquidity Sweep Entries', lessons: 3, completed: 0, locked: true },
      { id: 'm6', title: 'Checkpoint 2 — Aegis Certification', lessons: 1, completed: 0, locked: true, isCheckpoint: true },
    ],
  },
  {
    number: 3,
    title: 'Live Execution & Trade Management',
    subtitle: 'Real-time position scaling, partial profits, and breach protocols',
    status: 'locked',
    modules: [
      { id: 'm7', title: 'Session Timing & Volatility Windows', lessons: 3, completed: 0, locked: true },
      { id: 'm8', title: 'Position Scaling & Breach Protocol', lessons: 2, completed: 0, locked: true },
    ],
  },
  {
    number: 4,
    title: 'Desk Pro Certification',
    subtitle: 'Portfolio risk, mentorship capstone, and Aegis Desk Pro rank',
    status: 'locked',
    modules: [
      { id: 'm9', title: 'Portfolio-Level Risk Management', lessons: 3, completed: 0, locked: true },
      { id: 'm10', title: 'Final Capstone & Certification', lessons: 1, completed: 0, locked: true, isCheckpoint: true },
    ],
  },
]

export function CurriculumMap() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Curriculum Map</h1>
        <p className="text-sm text-[#93A29B]">4-phase progression. Pass each checkpoint to unlock the next phase.</p>
      </div>

      {/* Progress Overview */}
      <div className="flex items-center gap-4 rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-4 backdrop-blur-sm">
        <div className="flex -space-x-1">
          {[1, 2, 3, 4].map((p) => (
            <div key={p} className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${
              p === 1 ? 'border-[#18B76B] bg-[#18B76B]/20 text-[#18B76B] z-30' :
              'border-[#d4af37]/20 bg-[#12291F] text-[#93A29B] z-20'
            }`}>
              {p}
            </div>
          ))}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-white">Phase 1 of 4</span>
            <span className="text-xs font-mono text-[#93A29B]">17% Complete</span>
          </div>
          <div className="h-2 rounded-full bg-[#12291F] overflow-hidden">
            <div className="h-full w-[17%] rounded-full bg-gradient-to-r from-[#18B76B] to-[#3FE39C]" />
          </div>
        </div>
      </div>

      {/* Phases */}
      <div className="space-y-4">
        {PHASES.map((phase) => (
          <div key={phase.number} className={`rounded-2xl border backdrop-blur-sm overflow-hidden ${
            phase.status === 'locked' ? 'border-[#d4af37]/5 bg-[rgba(11,28,21,0.5)]' : 'border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)]'
          }`}>
            {/* Phase Header */}
            <div className="flex items-center gap-4 p-5">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                phase.status === 'locked' ? 'border-[#d4af37]/10 bg-[#12291F]' : 'border-[#d4af37]/25 bg-[#d4af37]/10'
              }`}>
                {phase.status === 'locked' ? (
                  <Lock className="h-5 w-5 text-[#93A29B]" />
                ) : (
                  <Zap className="h-5 w-5 text-[#D4AF37]" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-[#D4AF37] tracking-wider">PHASE {phase.number}</span>
                  {phase.status === 'in_progress' && (
                    <span className="rounded-full bg-[#18B76B]/15 px-2 py-0.5 text-[9px] font-bold text-[#18B76B]">IN PROGRESS</span>
                  )}
                </div>
                <h3 className={`text-base font-bold ${phase.status === 'locked' ? 'text-[#93A29B]' : 'text-white'}`}>{phase.title}</h3>
                <p className="text-xs text-[#93A29B]">{phase.subtitle}</p>
              </div>
            </div>

            {/* Modules */}
            {!phase.status.includes('locked') && (
              <div className="border-t border-[#d4af37]/5 px-5 py-3 space-y-1">
                {phase.modules.map((mod) => (
                  <div key={mod.id} className={`flex items-center gap-3 rounded-lg p-3 transition-colors ${
                    mod.locked ? 'opacity-40' : 'hover:bg-white/[0.02]'
                  }`}>
                    {mod.completed === mod.lessons ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#18B76B]" />
                    ) : mod.locked ? (
                      <Lock className="h-4 w-4 shrink-0 text-[#93A29B]" />
                    ) : mod.isCheckpoint ? (
                      <Trophy className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-[#93A29B]" />
                    )}
                    <div className="flex-1 min-w-0">
                      <span className={`text-sm font-medium ${mod.locked ? 'text-[#93A29B]' : 'text-[#CFD9D4]'}`}>{mod.title}</span>
                      <span className="ml-2 text-[10px] text-[#93A29B]">{mod.completed}/{mod.lessons} lessons</span>
                    </div>
                    {!mod.locked && mod.completed < mod.lessons && (
                      <NavLink to={`/portal/lesson/${mod.id}`} className="text-[#D4AF37] hover:text-[#F0D98C] transition-colors">
                        <ArrowRight className="h-4 w-4" />
                      </NavLink>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
