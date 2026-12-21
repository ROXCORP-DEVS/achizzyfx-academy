import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  color?: string
  trend?: 'up' | 'down' | 'neutral'
  className?: string
  onClick?: () => void
}

export function StatCard({ icon: Icon, label, value, color = '#18b76b', trend, className, onClick }: StatCardProps) {
  const Wrapper = onClick ? 'button' : 'div'
  const wrapperProps = onClick ? { onClick } : {}

  return (
    <Wrapper
      className={cn(
        'group rounded-xl border border-[var(--border-subtle)] bg-[var(--glass-bg)] backdrop-blur-[var(--glass-blur)] p-3 md:p-4 transition-all duration-300',
        onClick && 'cursor-pointer hover:border-[var(--border-default)] hover:shadow-[var(--glass-shadow-hover)] hover:-translate-y-0.5 active:scale-[0.97]',
        !onClick && 'hover:border-[var(--border-default)]',
        className,
      )}
      {...wrapperProps}
    >
      <div className="flex items-center gap-2.5 md:gap-3">
        <div
          className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-lg transition-transform group-hover:scale-110"
          style={{ backgroundColor: `${color}15`, border: `1px solid ${color}30` }}
        >
          <Icon className="h-4 w-4 md:h-5 md:w-5" style={{ color }} />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase truncate">{label}</p>
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold text-white truncate">{value}</p>
            {trend && (
              <span className={cn(
                'text-[10px] font-medium',
                trend === 'up' && 'text-[#18b76b]',
                trend === 'down' && 'text-[#DC2626]',
                trend === 'neutral' && 'text-[var(--text-tertiary)]',
              )}>
                {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '—'}
              </span>
            )}
          </div>
        </div>
      </div>
    </Wrapper>
  )
}
