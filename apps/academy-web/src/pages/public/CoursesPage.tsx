import { NavLink } from 'react-router-dom'
import { BookOpen, Lock, ArrowRight, Clock, BarChart3 } from 'lucide-react'
import { useScrollReveal } from '@/hooks/useScrollReveal'

const COURSES = [
  {
    id: 'small-account-survival',
    title: 'Small-Account Survival & Aegis Discipline',
    subtitle: 'Master $20–$200 account preservation, lot math, and liquidity trap elimination.',
    tier: 'FREE_FOUNDATION',
    difficulty: 'BEGINNER',
    modules: 3,
    lessons: 6,
    hours: 2,
    locked: true,
  },
  {
    id: 'aegis-multi-timeframe',
    title: 'Aegis Multi-Timeframe Execution',
    subtitle: 'H4 bias → M15 entry → M5 invalidation. The complete Aegis Filter workflow.',
    tier: 'IB_PRO',
    difficulty: 'INTERMEDIATE',
    modules: 4,
    lessons: 8,
    hours: 3,
    locked: true,
  },
  {
    id: 'elite-desk-mastery',
    title: 'Elite Desk: Live Execution Mastery',
    subtitle: 'Real-time trade management, scaling, and portfolio risk for funded accounts.',
    tier: 'ELITE_DESK',
    difficulty: 'PRO',
    modules: 5,
    lessons: 10,
    hours: 5,
    locked: true,
  },
]

const TIER_COLORS: Record<string, string> = {
  FREE_FOUNDATION: 'text-[#18B76B] bg-[#18B76B]/10 border-[#18B76B]/25',
  IB_PRO: 'text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/25',
  ELITE_DESK: 'text-[#F0D98C] bg-[#F0D98C]/10 border-[#F0D98C]/25',
}

const TIER_LABELS: Record<string, string> = {
  FREE_FOUNDATION: 'FOUNDATION',
  IB_PRO: 'IB PRO',
  ELITE_DESK: 'ELITE DESK',
}

const DIFF_COLORS: Record<string, string> = {
  BEGINNER: 'text-[#18B76B]',
  INTERMEDIATE: 'text-[#D4AF37]',
  PRO: 'text-[#EF4444]',
}

export function CoursesPage() {
  const revealRef = useScrollReveal()

  return (
    <div className="px-6 py-20 md:py-28">
      <div className="mx-auto max-w-[1200px]" ref={revealRef}>
        <div className="text-center mb-14">
          <span className="reveal-up stagger-1 text-xs font-bold text-[#D4AF37] tracking-wider">CURRICULUM</span>
          <h1 className="reveal-up stagger-2 mt-3 text-4xl font-extrabold text-white md:text-5xl">Course Catalog</h1>
          <p className="reveal-up stagger-3 mx-auto mt-4 max-w-xl text-[#93A29B]">Progression-gated courses designed for Nigerian retail traders. Each phase unlocks the next through checkpoint exams.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {COURSES.map((course, i) => (
            <div
              key={course.id}
              className={`reveal-up stagger-${i + 1} group relative rounded-2xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] overflow-hidden backdrop-blur-sm transition-all hover:border-[#d4af37]/30 hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)]`}
            >
              {/* Thumbnail with hover glow */}
              <div className="h-40 bg-gradient-to-br from-[#12291F] to-[#0B1C15] flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-20" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(212,175,55,0.3) 0%, transparent 70%)' }} />
                <BookOpen className="h-12 w-12 text-[#d4af37]/40 transition-all duration-300 group-hover:text-[#d4af37]/60 group-hover:scale-110" />
                {course.locked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#07130D]/60 backdrop-blur-sm">
                    <div className="flex items-center gap-2 rounded-full border border-[#d4af37]/20 bg-[#0B1C15]/90 px-4 py-2">
                      <Lock className="h-4 w-4 text-[#D4AF37]" />
                      <span className="text-xs font-bold text-[#D4AF37]">{TIER_LABELS[course.tier] ?? course.tier.replace(/_/g, ' ')}</span>
                    </div>
                  </div>
                )}
                {/* Hover radial glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(212,175,55,0.15) 0%, transparent 60%)' }} aria-hidden="true" />
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider ${TIER_COLORS[course.tier]}`}>
                    {TIER_LABELS[course.tier] ?? course.tier.replace(/_/g, ' ')}
                  </span>
                  <span className={`text-[10px] font-bold tracking-wider ${DIFF_COLORS[course.difficulty]}`}>
                    {course.difficulty}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-[#D4AF37] transition-colors">{course.title}</h3>
                <p className="mt-2 text-sm text-[#93A29B] leading-relaxed">{course.subtitle}</p>

                <div className="mt-4 flex items-center gap-4 text-xs text-[#93A29B]">
                  <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {course.modules} Modules</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {course.hours}h</span>
                  <span className="flex items-center gap-1"><BarChart3 className="h-3 w-3" /> {course.lessons} Lessons</span>
                </div>

                {!course.locked ? (
                  <NavLink
                    to="/login"
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-[#d4af37]/30 py-2.5 text-sm font-bold text-[#D4AF37] transition-all hover:bg-[#d4af37]/10 hover:-translate-y-0.5"
                  >
                    Start Course <ArrowRight className="h-4 w-4" />
                  </NavLink>
                ) : (
                  <NavLink
                    to="/pricing"
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-[#d4af37]/15 py-2.5 text-sm font-medium text-[#93A29B] transition-all hover:border-[#d4af37]/30 hover:text-[#D4AF37] hover:-translate-y-0.5"
                  >
                    Upgrade to Unlock
                  </NavLink>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
