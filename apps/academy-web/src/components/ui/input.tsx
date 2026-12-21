import * as React from 'react'
import { cn } from '@/lib/utils'

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        'flex h-11 w-full rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-[var(--text-disabled)] transition-colors',
        'focus:border-[var(--border-strong)] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/20',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
)
Input.displayName = 'Input'

export { Input }
