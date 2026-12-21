import { cn } from '@/lib/utils'

type GlassCardProps = {
  children: React.ReactNode
  className?: string
  hover?: boolean
  elevated?: boolean
  subtle?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  onClick?: () => void
}

const paddingMap = {
  none: '',
  sm: 'p-3 md:p-4',
  md: 'p-4 md:p-5',
  lg: 'p-6 md:p-8',
}

export function GlassCard({
  children,
  className,
  hover = false,
  elevated = false,
  subtle = false,
  padding = 'md',
  onClick,
}: GlassCardProps) {
  const variant = elevated
    ? 'bg-[rgba(11,28,21,0.92)] border-[var(--border-default)] backdrop-blur-2xl shadow-[0_16px_48px_rgba(0,0,0,0.4)]'
    : subtle
      ? 'bg-[var(--surface-3)] border-[var(--border-subtle)] backdrop-blur-sm'
      : 'bg-[var(--glass-bg)] border-[var(--glass-border)] backdrop-blur-[var(--glass-blur)] shadow-[var(--glass-shadow)]'

  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-xl border',
        variant,
        paddingMap[padding],
        hover && [
          'transition-all duration-300',
          'hover:border-[var(--border-default)] hover:shadow-[var(--glass-shadow-hover)] hover:-translate-y-0.5',
        ],
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {children}
    </div>
  )
}
