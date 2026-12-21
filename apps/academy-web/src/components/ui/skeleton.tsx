import { cn } from '@/lib/utils'

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-lg bg-white/[0.04] animate-shimmer', className)}
      style={{
        backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(212,175,55,0.04) 50%, transparent 100%)',
        backgroundSize: '200% 100%',
      }}
      {...props}
    />
  )
}

export { Skeleton }
