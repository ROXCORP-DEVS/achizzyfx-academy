import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface PageHeaderProps {
  title: string
  description?: string
  /** Mono uppercase line above the title — puts the page in context. */
  kicker?: string
  icon?: LucideIcon
  /** Primary affordance, e.g. an action Button. */
  action?: React.ReactNode
  /** Secondary affordances that should not compete with `action`. */
  actions?: React.ReactNode
  /** Status pills rendered under the description. */
  meta?: React.ReactNode
  className?: string
}

export function PageHeader({ title, description, kicker, icon: Icon, action, actions, meta, className }: PageHeaderProps) {
  return (
    <header className={cn('rise-in flex flex-wrap items-start justify-between gap-x-6 gap-y-4', className)}>
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        {Icon && (
          <div className="desk-chip h-11 w-11 shrink-0">
            <Icon className="h-5 w-5 text-[var(--gold)]" strokeWidth={1.75} />
          </div>
        )}
        <div className="min-w-0">
          {kicker && <p className="desk-kicker mb-1">{kicker}</p>}
          <h1 className="text-gradient-gold text-2xl font-extrabold tracking-tight md:text-[28px]">{title}</h1>
          {description && (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-[15px]">
              {description}
            </p>
          )}
          {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
        </div>
      </div>
      {(action || actions) && (
        <div className="rise-in rise-2 flex shrink-0 items-center gap-2">
          {actions}
          {action}
        </div>
      )}
    </header>
  )
}
