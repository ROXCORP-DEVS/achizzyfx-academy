import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-bold text-sm transition-all active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap cursor-pointer border-0',
  {
    variants: {
      variant: {
        gold: 'bg-gradient-to-br from-[#F0D98C] via-[#D4AF37] to-[#A07D22] text-[#07130D] hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)] hover:-translate-y-0.5',
        outline: 'border border-[var(--border-strong)] text-[#d4af37] hover:bg-[#d4af37]/10 bg-transparent',
        ghost: 'text-[var(--text-secondary)] hover:bg-white/[0.04] hover:text-white bg-transparent',
        destructive: 'border border-[#DC2626]/30 text-[#DC2626] hover:bg-[#DC2626]/10 bg-transparent',
        emerald: 'bg-gradient-to-br from-[#34d399] via-[#18b76b] to-[#0d8a4e] text-[#07130D] hover:shadow-[0_8px_24px_rgba(24,183,107,0.3)] hover:-translate-y-0.5',
        link: 'text-[#d4af37] underline-offset-4 hover:underline p-0 h-auto bg-transparent',
      },
      size: {
        sm: 'h-8 px-3 text-xs rounded-lg',
        md: 'h-10 px-5',
        lg: 'h-12 px-6 text-base',
        icon: 'h-9 w-9 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'gold',
      size: 'md',
    },
  },
)

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      ref={ref}
      type={type}
      {...props}
    />
  ),
)
Button.displayName = 'Button'

export { Button, buttonVariants }
