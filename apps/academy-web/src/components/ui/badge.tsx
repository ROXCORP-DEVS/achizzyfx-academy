import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full font-medium text-[10px] tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[#d4af37]/15 text-[#d4af37] border border-[var(--border-strong)]',
        bull: 'bg-[#18b76b]/15 text-[#18b76b] border border-[#18b76b]/30',
        bear: 'bg-[#DC2626]/15 text-[#DC2626] border border-[#DC2626]/30',
        outline: 'border border-[var(--border-default)] text-[var(--text-secondary)]',
        tier: 'bg-[#d4af37]/10 text-[#f3d97d] border border-[#d4af37]/25',
        muted: 'bg-white/[0.04] text-[var(--text-tertiary)] border border-[var(--border-subtle)]',
      },
      size: {
        sm: 'px-1.5 py-0.5 text-[9px]',
        md: 'px-2 py-0.5 text-[10px]',
        lg: 'px-2.5 py-1 text-xs',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)

interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant, size }), className)} {...props} />
}

export { Badge, badgeVariants }
