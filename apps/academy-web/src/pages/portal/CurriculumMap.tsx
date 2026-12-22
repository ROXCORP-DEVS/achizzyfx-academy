import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Lock, Play, Sparkles } from 'lucide-react'
import { lms, type LmsLessonSummary } from '@/lib/api'
import { queryKeys } from '@/lib/queryKeys'
import { GlassCard } from '@/components/shared/GlassCard'
import { categoryIcon } from './AcademyPage'

function LessonRow({ lesson }: { lesson: LmsLessonSummary }) {
  const state = lesson.locked ? 'locked' : lesson.completed ? 'done' : 'todo'
  const Icon = lesson.locked ? Lock : lesson.completed ? CheckCircle2 : Play

  return (
    <Link
      to={`/portal/academy/lesson/${lesson.slug}`}
      className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--surface-2)] min-h-[56px]"
      aria-label={`${lesson.title} — ${state === 'locked' ? 'locked' : state === 'done' ? 'completed' : 'not started'}`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          state === 'done'
            ? 'bg-[#18b76b]/15 text-[#18b76b]'
            : state === 'locked'
              ? 'bg-[rgba(255,255,255,0.04)] text-[#93A29B]'
              : 'bg-[#d4af37]/12 text-[#d4af37]'
        }`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${state === 'done' ? 'text-[#93A29B]' : 'text-white'}`}>
          {lesson.title}
        </p>
        <div className="flex items-center gap-3 mt-0.5 text-[11px] text-[#93A29B]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {lesson.estimated_minutes} min
          </span>
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {lesson.xp_reward} XP
          </span>
        </div>
      </div>

      {lesson.locked ? (
        <span className="shrink-0 rounded-full border border-[rgba(212,175,55,0.3)] px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#f0d98c]">
          PREMIUM
        </span>
      ) : (
        <ArrowRight className="h-4 w-4 shrink-0 text-[#93A29B]" aria-hidden="true" />
      )}
    </Link>
  )
}

export function CurriculumMap() {
  const [params] = useSearchParams()
  const courseSlug = params.get('course')

  const catalog = useQuery({ queryKey: queryKeys.lms.catalog(), queryFn: lms.catalog, staleTime: 60_000 })
  const lessonsQuery = useQuery({
    queryKey: queryKeys.lms.lessons(courseSlug ?? 'all'),
    queryFn: () => lms.lessons(courseSlug ?? undefined),
    staleTime: 30_000,
  })

  const lessons = lessonsQuery.data?.lessons ?? []
  const activeCourse = courseSlug ? catalog.data?.categories.find(c => c.slug === courseSlug) : undefined
  const ActiveIcon = activeCourse ? categoryIcon(activeCourse.icon) : null

  // arrival order already runs course → module → lesson, so grouping preserves it
  const groups: { course: string; courseSlug: string; modules: { title: string; lessons: LmsLessonSummary[] }[] }[] = []
  for (const lesson of lessons) {
    let courseGroup = groups.find(g => g.courseSlug === lesson.category_slug)
    if (!courseGroup) {
      courseGroup = { course: lesson.category_name, courseSlug: lesson.category_slug, modules: [] }
      groups.push(courseGroup)
    }
    let moduleGroup = courseGroup.modules.find(m => m.title === lesson.module_title)
    if (!moduleGroup) {
      moduleGroup = { title: lesson.module_title, lessons: [] }
      courseGroup.modules.push(moduleGroup)
    }
    moduleGroup.lessons.push(lesson)
  }

  return (
    <div className="space-y-5 md:space-y-6">
      <div>
        <Link
          to="/portal/academy"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93A29B] hover:text-[#f0d98c] min-h-[36px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Academy
        </Link>
        <div className="flex items-center gap-3 mt-2">
          {ActiveIcon && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#d4af37]/12 text-[#d4af37]">
              <ActiveIcon className="h-5 w-5" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              {activeCourse ? activeCourse.name : 'Curriculum Map'}
            </h1>
            <p className="text-sm text-[#CFD9D4] mt-0.5">
              {activeCourse?.description || 'Every lesson in publication order, with your progress on each.'}
            </p>
          </div>
        </div>
      </div>

      {activeCourse && (
        <GlassCard>
          {(() => {
            const percent = Math.round((activeCourse.completed_count / Math.max(1, activeCourse.lesson_count)) * 100)
            return (
              <>
                <div className="flex items-center justify-between mb-2 text-xs">
                  <span className="text-[#CFD9D4]">
                    {activeCourse.completed_count} of {activeCourse.lesson_count} lessons · {activeCourse.total_minutes} min
                  </span>
                  <span className="font-mono text-[#f0d98c]">{percent}%</span>
                </div>
                <div className="h-2 rounded-full bg-[rgba(212,175,55,0.08)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-700 ease-out"
                    style={{ width: `${percent}%`, background: 'linear-gradient(90deg, #A07D22, #D4AF37 40%, #F0D98C)' }}
                  />
                </div>
              </>
            )
          })()}
        </GlassCard>
      )}

      {!courseSlug && (catalog.data?.categories.length ?? 0) > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
          <Link
            to="/portal/academy/curriculum"
            className="shrink-0 rounded-full px-4 py-2 text-xs font-medium bg-[#d4af37]/15 text-[#f0d98c] border border-[rgba(212,175,55,0.3)] min-h-[40px] inline-flex items-center"
          >
            All tracks
          </Link>
          {catalog.data!.categories.map(cat => (
            <Link
              key={cat.slug}
              to={`/portal/academy/curriculum?course=${cat.slug}`}
              className="shrink-0 rounded-full px-4 py-2 text-xs font-medium text-[#93A29B] border border-[rgba(212,175,55,0.08)] hover:text-white hover:border-[rgba(212,175,55,0.15)] min-h-[40px] inline-flex items-center"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}

      {lessonsQuery.isPending ? (
        <GlassCard className="space-y-3" padding="none">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-3 px-4 py-3.5">
              <div className="h-9 w-9 rounded-lg bg-[rgba(18,41,31,0.6)] animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/2 rounded bg-[rgba(18,41,31,0.6)] animate-pulse" />
                <div className="h-2.5 w-24 rounded bg-[rgba(18,41,31,0.6)] animate-pulse" />
              </div>
            </div>
          ))}
        </GlassCard>
      ) : lessonsQuery.isError ? (
        <GlassCard className="text-center" padding="lg">
          <p className="text-sm text-[#93A29B]">Could not load the curriculum. Check your connection.</p>
        </GlassCard>
      ) : groups.length === 0 ? (
        <GlassCard className="text-center" padding="lg">
          <p className="text-sm text-[#93A29B]">No published lessons in this track yet.</p>
        </GlassCard>
      ) : (
        <div className="space-y-6">
          {groups.map(group => (
            <section key={group.courseSlug} className="space-y-3">
              {!courseSlug && (
                <h2 className="text-xs font-bold tracking-[0.14em] text-[#93A29B] pt-1">{group.course.toUpperCase()}</h2>
              )}
              {group.modules.map(module => {
                const done = module.lessons.filter(l => l.completed).length
                return (
                  <GlassCard key={`${group.courseSlug}/${module.title}`} padding="none" className="overflow-hidden">
                    <div className="border-b border-[rgba(212,175,55,0.08)] bg-[rgba(11,28,21,0.85)] px-4 py-3">
                      <p className="text-xs font-bold tracking-wide text-[#f0d98c]">{module.title}</p>
                      <p className="text-[11px] text-[#93A29B] mt-0.5">
                        {done} / {module.lessons.length} complete
                      </p>
                    </div>
                    <div className="divide-y divide-[rgba(212,175,55,0.08)]">
                      {module.lessons.map(lesson => (
                        <LessonRow key={lesson.id} lesson={lesson} />
                      ))}
                    </div>
                  </GlassCard>
                )
              })}
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
