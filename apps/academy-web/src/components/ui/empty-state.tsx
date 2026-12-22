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
    <div className={cn('px-5 py-12 text-center md:py-16', className)}>
      <div className="desk-chip mx-auto mb-3 h-12 w-12 rounded-xl">
        <Icon className="h-6 w-6 text-[#d4af37]/70" strokeWidth={1.6} />
      </div>
      <p className="mb-1 text-sm font-semibold text-[var(--text-secondary)]">{title}</p>
      {description && <p className="mx-auto mb-4 max-w-sm text-xs leading-relaxed text-[var(--text-tertiary)]">{description}</p>}
      {action && (
        <Button variant="outline" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
