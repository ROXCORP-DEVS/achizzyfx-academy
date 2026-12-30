import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Play,
  Shield,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react'
import { lms, type LmsCategory } from '@/lib/api'
import { queryKeys } from '@/lib/queryKeys'
import { GlassCard } from '@/components/shared/GlassCard'

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  BookOpen,
  TrendingUp,
  Shield,
  Brain,
  Bot,
}

export function categoryIcon(icon: string | null) {
  return (icon && CATEGORY_ICONS[icon]) || GraduationCap
}

function ProgressBar({ percent, className = '' }: { percent: number; className?: string }) {
  return (
    <div className={`h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${Math.min(100, Math.max(0, percent))}%`, background: 'var(--gradient-gold)' }}
      />
    </div>
  )
}

export function AcademyPage() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: queryKeys.lms.catalog(),
    queryFn: lms.catalog,
    staleTime: 60 * 1000,
  })

  if (isPending) {
    return (
      <div className="flex items-center justify-center py-24" role="status" aria-live="polite">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--gold)]" />
        <span className="sr-only">Loading your curriculum</span>
      </div>
    )
  }

  if (!data) {
    return (
      <GlassCard className="text-center" padding="lg">
        <ShieldAlert className="h-8 w-8 text-[var(--gold)] mx-auto mb-3" />
        <p className="text-sm text-[var(--text-secondary)]">The Academy curriculum is unavailable right now.</p>
        <button
          onClick={() => void refetch()}
          className="mt-4 rounded-lg border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--gold-soft)] min-h-[40px]"
        >
          Try again
        </button>
      </GlassCard>
    )
  }

  const { progress, categories, continue_lesson: nextUp, member } = data

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Hero — ambient radial drift inside the card, subtle lift on hover */}
      <GlassCard padding="none" className="relative overflow-hidden group hover:-translate-y-0.5 transition-transform duration-300">
        <div
          className="absolute pointer-events-none"
          style={{
            width: '130%',
            height: '150%',
            top: '-40%',
            left: '-15%',
            background:
              'radial-gradient(circle at 30% 40%, rgba(212,175,55,0.16) 0%, rgba(212,175,55,0) 55%), radial-gradient(circle at 78% 70%, rgba(24,183,107,0.14) 0%, rgba(24,183,107,0) 55%)',
            filter: 'blur(48px)',
            animation: 'orbBreathe 14s ease-in-out infinite',
          }}
          aria-hidden="true"
        />

        <div className="relative flex flex-col md:flex-row items-start gap-5 p-5 sm:p-7">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[rgba(7,19,13,0.7)] shadow-[0_0_28px_rgba(212,175,55,0.18)]">
            <img src="/achizzy-emblem.svg" alt="AchizzyFX Academy emblem" className="h-10 w-10" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#18b76b]/30 bg-[#18b76b]/10 px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-[var(--emerald-soft)]">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              {member.academy_active ? 'VERIFIED ACADEMY ACCESS' : 'ENROLMENT REQUIRED'}
            </span>
            <h1 className="mt-3 text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              AchizzyFX Academy
            </h1>
            <p className="text-sm md:text-base text-[var(--text-secondary)] mt-1.5 leading-relaxed max-w-xl">
              {member.academy_active
                ? `Your Forex Academy workspace and Abuja learning-hub curriculum are ready${
                    progress.total_lessons > 0 ? ` — ${progress.completed} of ${progress.total_lessons} lessons complete.` : '.'
                  }`
                : `Your Academy seat is not active yet. Enrol to unlock the full curriculum and Abuja learning-hub access${
                    progress.total_lessons > 0 ? ` — ${progress.completed} of ${progress.total_lessons} lessons complete.` : '.'
                  }`}
            </p>

            {progress.total_lessons > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[var(--text-tertiary)]">
                    {progress.completed} / {progress.total_lessons} lessons · {progress.total_minutes} min total
                  </span>
                  <span className="font-mono text-[var(--gold-soft)]">{progress.percent}%</span>
                </div>
                <ProgressBar percent={progress.percent} />
              </div>
            )}

            {nextUp && !nextUp.locked ? (
              <Link
                to={`/portal/academy/lesson/${nextUp.slug}`}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--gradient-gold)] px-5 py-3 text-sm font-bold text-[#07130D] shadow-[0_8px_24px_rgba(212,175,55,0.22)] transition-shadow hover:shadow-[0_10px_32px_rgba(212,175,55,0.34)] min-h-[44px]"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Continue: {nextUp.title}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : !member.academy_active && progress.total_lessons > 0 ? (
              <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-soft)]">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                Enrol to unlock the full curriculum.
              </p>
            ) : (
              progress.total_lessons > 0 && (
                <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--emerald-soft)]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Curriculum complete — revisit any track below.
                </p>
              )
            )}
          </div>
        </div>
      </GlassCard>

      {!member.academy_active && (
        <GlassCard className="border-[var(--border-strong)]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold tracking-[0.16em] text-[var(--gold-soft)]">
                FOREX ACADEMY · $100 / 3 MONTHS
              </p>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Paid lessons are locked. Enrol to unlock the full curriculum and Abuja learning-hub access.
                Trading carries risk with no profit guarantees.
              </p>
            </div>
            <a
              href="https://achizzyfx.com/portal/billing?plan=academy_3mo"
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--gold-soft)] hover:bg-[#d4af37]/10 min-h-[44px]"
            >
              JOIN ACADEMY NOW
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </GlassCard>
      )}

      {/* Tracks */}
      <section aria-labelledby="academy-tracks">
        <div className="flex items-baseline justify-between mb-3">
          <h2 id="academy-tracks" className="text-sm font-bold tracking-[0.14em] text-[var(--text-tertiary)]">
            CURRICULUM TRACKS
          </h2>
          <Link
            to="/portal/academy/curriculum"
            className="text-xs font-semibold text-[var(--gold-soft)] hover:text-white inline-flex items-center gap-1 min-h-[36px]"
          >
            Full map
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        {categories.length === 0 ? (
          <GlassCard className="text-center" padding="lg">
            <BookOpen className="h-9 w-9 text-[var(--text-tertiary)] mx-auto mb-3" />
            <p className="text-sm text-[var(--text-tertiary)]">No published coursework yet.</p>
          </GlassCard>
        ) : (
          <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((cat: LmsCategory) => {
              const Icon = categoryIcon(cat.icon)
              const percent = cat.lesson_count > 0 ? (cat.completed_count / cat.lesson_count) * 100 : 0
              return (
                <Link key={cat.slug} to={`/portal/academy/curriculum?course=${cat.slug}`} className="block min-h-[44px]">
                  <GlassCard hover className="h-full">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#d4af37]/10 text-[var(--gold)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white leading-snug">{cat.name}</p>
                        <p className="text-xs text-[var(--text-tertiary)] mt-1 line-clamp-2">
                          {cat.description || `${cat.lesson_count} lessons`}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="text-[var(--text-tertiary)]">
                          {cat.completed_count}/{cat.lesson_count} · {cat.total_minutes} min
                        </span>
                        {percent === 100 ? (
                          <span className="font-semibold text-[var(--emerald-soft)]">Complete</span>
                        ) : (
                          <span className="font-mono text-[var(--gold-soft)]">{Math.round(percent)}%</span>
                        )}
                      </div>
                      <ProgressBar percent={percent} />
                    </div>
                  </GlassCard>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
