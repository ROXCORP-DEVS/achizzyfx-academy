import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'
import { AnimatedNumber } from '@/components/shared/AnimatedNumber'

type Tone = 'gold' | 'emerald' | 'bear' | 'blue' | 'silver'
type Trend = 'up' | 'down' | 'neutral'

const TONE_COLOR: Record<Tone, string> = {
  gold: '#D4AF37',
  emerald: '#18B76B',
  bear: '#DC2626',
  blue: '#3B82F6',
  silver: '#CFD9D4',
}

interface StatCardProps {
  label: string
  value: string | number
  icon?: LucideIcon
  tone?: Tone
  /** Overrides the tone palette for one-off brand colors. */
  color?: string
  trend?: Trend
  /** Delta text shown beside the trend arrow, e.g. "+12%". */
  delta?: string
  hint?: string
  decimals?: number
  prefix?: string
  suffix?: string
  /** Optional trailing visual, e.g. a Sparkline. */
  chart?: React.ReactNode
  className?: string
  onClick?: () => void
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'emerald',
  color,
  trend,
  delta,
  hint,
  decimals,
  prefix,
  suffix,
  chart,
  className,
  onClick,
}: StatCardProps) {
  const accent = color ?? TONE_COLOR[tone]
  const Wrapper = onClick ? 'button' : 'div'
  const numeric = typeof value === 'number'

  return (
    <Wrapper
      onClick={onClick}
      {...(onClick ? { type: 'button' as const } : {})}
      className={cn(
        'glass-card glass-card-hover group relative w-full overflow-hidden p-4 text-left',
        onClick && 'cursor-pointer active:scale-[0.98]',
        className,
      )}
    >
      {/* Tone wash keeps tiles related to the brand palette instead of a flat card. */}
      <div
        className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full opacity-[0.14] blur-2xl transition-opacity duration-500 group-hover:opacity-30"
        style={{ background: accent }}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-3">
        <p className="desk-label truncate">{label}</p>
        {Icon && (
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-110"
            style={{ backgroundColor: `${accent}18`, border: `1px solid ${accent}33` }}
          >
            <Icon className="h-4 w-4" style={{ color: accent }} strokeWidth={1.9} />
          </div>
        )}
      </div>

      <div className="relative mt-2.5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="desk-numeral truncate text-2xl text-white md:text-[26px]">
              {numeric ? (
                <AnimatedNumber
                  value={value}
                  {...(decimals !== undefined ? { decimals } : {})}
                  {...(prefix ? { prefix } : {})}
                  {...(suffix ? { suffix } : {})}
                />
              ) : (
                value
              )}
            </p>
            {(trend || delta) && (
              <span
                className={cn(
                  'mb-0.5 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                  trend === 'up' && 'bg-[#18b76b]/15 text-[#3FE39C]',
                  trend === 'down' && 'bg-[#DC2626]/15 text-[#F87171]',
                  (!trend || trend === 'neutral') && 'bg-white/[0.05] text-[var(--text-tertiary)]',
                )}
              >
                {trend === 'up' ? '↑' : trend === 'down' ? '↓' : null}
                {delta}
              </span>
            )}
          </div>
          {hint && <p className="mt-1 truncate text-[11px] text-[var(--text-tertiary)]">{hint}</p>}
        </div>
        {chart && <div className="shrink-0 self-end">{chart}</div>}
      </div>
    </Wrapper>
  )
}
