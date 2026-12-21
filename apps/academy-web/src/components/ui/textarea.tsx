import * as React from 'react'
import { cn } from '@/lib/utils'

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      className={cn(
        'flex min-h-[80px] w-full rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-[var(--text-disabled)] transition-colors resize-none',
        'focus:border-[var(--border-strong)] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/20',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
)
Textarea.displayName = 'Textarea'

export { Textarea }
