import { useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

interface PullToRefreshProps {
  onRefresh: () => Promise<void>
  children: ReactNode
  className?: string
}

export function PullToRefresh({ onRefresh, children, className }: PullToRefreshProps) {
  const [pullDistance, setPullDistance] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const startY = useRef(0)
  const isPulling = useRef(false)
  const THRESHOLD = 80

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isRefreshing) return
    startY.current = e.touches[0].clientY
    isPulling.current = true
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPulling.current || isRefreshing) return

    const dy = e.touches[0].clientY - startY.current
    if (dy > 0 && window.scrollY === 0) {
      const resistance = dy * 0.5
      setPullDistance(Math.min(resistance, THRESHOLD * 2))
    }
  }

  const handleTouchEnd = async () => {
    isPulling.current = false

    if (pullDistance >= THRESHOLD && !isRefreshing) {
      setIsRefreshing(true)
      setPullDistance(THRESHOLD)
      try {
        await onRefresh()
      } finally {
        setIsRefreshing(false)
        setPullDistance(0)
      }
    } else {
      setPullDistance(0)
    }
  }

  const isReady = pullDistance >= THRESHOLD

  return (
    <div
      className={cn('relative', className)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="absolute left-0 right-0 flex justify-center overflow-hidden transition-[height] duration-200"
        style={{ height: pullDistance > 0 || isRefreshing ? `${Math.max(pullDistance, isRefreshing ? THRESHOLD : 0)}px` : '0px', top: `-${Math.max(pullDistance, isRefreshing ? THRESHOLD : 0)}px` }}
      >
        <div className="flex h-16 items-center justify-center">
          {isRefreshing ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#D4AF37]" />
          ) : (
            <div
              className={cn(
                'h-3 w-3 rounded-full border-2 transition-all',
                isReady
                  ? 'border-[#D4AF37] scale-125'
                  : 'border-[#93A29B]/50',
              )}
              style={{
                borderTopColor: isReady ? '#D4AF37' : undefined,
                transform: `rotate(${pullDistance * 3}deg)`,
              }}
            />
          )}
        </div>
      </div>

      <div
        className="transition-transform duration-200"
        style={{ transform: `translateY(${pullDistance > 0 || isRefreshing ? Math.max(pullDistance, isRefreshing ? THRESHOLD : 0) : 0}px)` }}
      >
        {children}
      </div>
    </div>
  )
}
