import { useNavigate, useParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Lock,
  Sparkles,
} from 'lucide-react'
import { lms, type LmsBlock } from '@/lib/api'
import { queryKeys } from '@/lib/queryKeys'
import { GlassCard } from '@/components/shared/GlassCard'
import { Markdown } from '@/components/shared/Markdown'

const ENROLL_URL = 'https://achizzyfx.com/portal/billing?plan=academy_3mo'

type MicroConcept = {
  eyebrow?: string | null
  headline?: string | null
  body_markdown?: string | null
  diagram_url?: string | null
  key_rule_callout?: string | null
}

function BlockView({ block }: { block: LmsBlock }) {
  if (block.block_type === 'micro_concept') {
    const data = (block.data ?? {}) as MicroConcept
    return (
      <article className="space-y-4">
        {data.eyebrow && (
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#d4af37]">{data.eyebrow.toUpperCase()}</p>
        )}
        {data.headline && (
          <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">{data.headline}</h2>
        )}
        {data.body_markdown && <Markdown source={data.body_markdown} />}
        {data.key_rule_callout && (
          <div className="flex gap-3 rounded-xl border border-[rgba(212,175,55,0.28)] bg-[rgba(212,175,55,0.07)] p-4">
            <Lightbulb className="h-4.5 w-4.5 shrink-0 text-[#d4af37] mt-0.5" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-[#f0d98c]">{data.key_rule_callout}</p>
          </div>
        )}
      </article>
    )
  }

  const data = (block.data ?? {}) as Record<string, string | undefined>
  const summary = data.headline || data.title || data.prompt || data.question_markdown
  return (
    <GlassCard subtle>
      <p className="text-xs font-bold tracking-[0.14em] text-[#93A29B]">{block.block_type.replace(/_/g, ' ').toUpperCase()}</p>
      {summary ? (
        <p className="mt-2 text-sm text-[#CFD9D4] leading-relaxed">{summary}</p>
      ) : (
        <p className="mt-2 text-sm text-[#93A29B]">
          This step uses an exercise type the reader does not render yet.
        </p>
      )}
    </GlassCard>
  )
}

export function LessonPlayer() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: queryKeys.lms.lesson(slug),
    queryFn: () => lms.lesson(slug),
    enabled: !!slug,
    staleTime: 60_000,
  })

  const complete = useMutation({
    mutationFn: () => lms.complete(slug),
    onSuccess: result => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.lms.all })
      toast.success(
        result.already_completed
          ? 'Already marked complete'
          : result.xp_awarded > 0
            ? `Lesson complete — +${result.xp_awarded} XP`
            : 'Lesson complete'
      )
    },
    onError: () => toast.error('Could not save your progress. Try again.'),
  })

  if (query.isPending) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-4 w-28 rounded bg-[rgba(18,41,31,0.6)] animate-pulse" />
        <div className="h-8 w-2/3 rounded bg-[rgba(18,41,31,0.6)] animate-pulse" />
        <div className="h-64 rounded-xl bg-[rgba(18,41,31,0.6)] animate-pulse" />
      </div>
    )
  }

  if (query.isError || !query.data) {
    return (
      <GlassCard className="text-center" padding="lg">
        <p className="text-sm text-[#CFD9D4]">This lesson could not be opened.</p>
        <Link
          to="/portal/academy"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#f0d98c] min-h-[40px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Academy
        </Link>
      </GlassCard>
    )
  }

  const { lesson, blocks } = query.data

  return (
    <div className="space-y-5 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to={`/portal/academy/curriculum?course=${lesson.category_slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93A29B] hover:text-[#f0d98c] min-h-[40px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {lesson.category_name}
        </Link>
        <span className="font-mono text-[11px] text-[#93A29B]">
          LESSON {lesson.position} / {lesson.total_lessons}
        </span>
      </div>

      <GlassCard padding="lg" className="space-y-4">
        <div className="space-y-2">
          <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">{lesson.title}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#93A29B]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {lesson.estimated_minutes} min
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {lesson.xp_reward} XP
            </span>
            <span className="truncate">{lesson.module_title}</span>
            {lesson.completed && (
              <span className="inline-flex items-center gap-1 font-semibold text-[#18b76b]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Completed
              </span>
            )}
          </div>
        </div>

        {lesson.locked ? (
          <div className="flex flex-col items-start gap-3 rounded-xl border border-[rgba(212,175,55,0.3)] bg-[rgba(212,175,55,0.06)] p-5">
            <div className="flex items-center gap-2 text-[#d4af37]">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <p className="text-xs font-bold tracking-[0.14em]">PREMIUM LESSON</p>
            </div>
            <p className="text-sm leading-relaxed text-[#CFD9D4]">
              {blocks.find(b => b.preview?.headline)?.preview?.headline || lesson.title} is part of the paid Forex
              Academy curriculum — $100 for 3 months, including Abuja learning-hub access.
            </p>
            <a
              href={ENROLL_URL}
              className="inline-flex items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#A07D22,#D4AF37_40%,#F0D98C)] px-4 py-2.5 text-xs font-bold text-[#07130D] min-h-[44px]"
            >
              Unlock the Academy
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <p className="text-[11px] text-[#93A29B]">Trading carries risk with no profit guarantees.</p>
          </div>
        ) : (
          <div className="space-y-8 border-t border-[rgba(212,175,55,0.08)] pt-5">
            {blocks.length === 0 ? (
              <p className="text-sm text-[#93A29B]">Content for this lesson is being prepared.</p>
            ) : (
              blocks.map((block, i) => <BlockView key={`${block.block_type}-${i}`} block={block} />)
            )}
          </div>
        )}
      </GlassCard>

      {!lesson.locked && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {!lesson.completed ? (
            <button
              onClick={() => complete.mutate()}
              disabled={complete.isPending}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#0A7746,#18B76B_60%,#3FE39C)] px-5 py-3 text-sm font-bold text-[#04170E] shadow-[0_8px_24px_rgba(24,183,107,0.22)] disabled:opacity-60 min-h-[44px]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {complete.isPending ? 'Saving…' : 'Mark lesson complete'}
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-xl border border-[rgba(24,183,107,0.3)] px-5 py-3 text-sm font-semibold text-[#18b76b] min-h-[44px]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Lesson complete
            </span>
          )}

          {lesson.next && (
            <button
              onClick={() => navigate(`/portal/academy/lesson/${lesson.next!.slug}`)}
              className="sm:ml-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[rgba(212,175,55,0.3)] px-4 py-3 text-xs font-bold tracking-wide text-[#f0d98c] hover:bg-[rgba(212,175,55,0.10)] min-h-[44px]"
            >
              Next: {lesson.next.title}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {lesson.prev && (
        <Link
          to={`/portal/academy/lesson/${lesson.prev.slug}`}
          className="inline-flex items-center gap-1.5 text-xs text-[#93A29B] hover:text-[#f0d98c] min-h-[40px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Previous: {lesson.prev.title}
        </Link>
      )}
    </div>
  )
}
