import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface SectionCardProps {
  title?: string
  description?: string
  icon?: LucideIcon
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
  /** Flattens inner padding when the caller supplies its own layout. */
  flush?: boolean
  /** Entrance stagger step, 1-8. */
  rise?: number
}

export function SectionCard({
  title,
  description,
  icon: Icon,
  action,
  children,
  className,
  bodyClassName,
  flush = false,
  rise,
}: SectionCardProps) {
  return (
    <section
      className={cn('glass-card glass-card-hover overflow-hidden', rise && `rise-in rise-${rise}`, !rise && 'rise-in', className)}
    >
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3 md:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            {Icon && (
              <span className="desk-chip h-7 w-7 rounded-md">
                <Icon className="h-3.5 w-3.5 text-[var(--gold)]" strokeWidth={1.9} />
              </span>
            )}
            <div className="min-w-0">
              {title && <h2 className="truncate text-sm font-bold tracking-tight text-white">{title}</h2>}
              {description && <p className="truncate text-[11px] text-[var(--text-tertiary)]">{description}</p>}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div className={cn(!flush && 'p-4 md:p-5', bodyClassName)}>{children}</div>
    </section>
  )
}
