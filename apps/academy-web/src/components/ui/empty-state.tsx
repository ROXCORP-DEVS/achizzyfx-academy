import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'
import { Button } from './button'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('px-5 py-12 md:py-16 text-center', className)}>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.03] border border-[var(--border-subtle)] mx-auto mb-3">
        <Icon className="h-6 w-6 text-slate-600" />
      </div>
      <p className="text-sm font-medium text-[var(--text-tertiary)] mb-1">{title}</p>
      {description && <p className="text-xs text-slate-600 mb-4">{description}</p>}
      {action && (
        <Button variant="outline" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
