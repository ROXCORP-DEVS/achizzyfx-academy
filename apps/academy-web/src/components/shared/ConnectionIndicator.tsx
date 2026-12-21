import { cn } from '@/lib/utils'
import { useConnectionStatus } from '@/hooks/useSignalStream'

const STATUS_CONFIG = {
  connected: {
    dot: 'bg-[#18b76b] shadow-[0_0_6px_rgba(24,183,107,0.6)]',
    ping: 'bg-[#34d399]',
    text: 'text-[#34d399]',
    label: 'LIVE',
  },
  connecting: {
    dot: 'bg-[#D4AF37] shadow-[0_0_6px_rgba(212,175,55,0.6)]',
    ping: 'bg-[#F0D98C]',
    text: 'text-[#F0D98C]',
    label: 'SYNCING',
  },
  disconnected: {
    dot: 'bg-slate-500',
    ping: '',
    text: 'text-slate-400',
    label: 'OFFLINE',
  },
  error: {
    dot: 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]',
    ping: '',
    text: 'text-red-400',
    label: 'ERROR',
  },
} as const

export function ConnectionIndicator({ className }: { className?: string }) {
  const status = useConnectionStatus()
  const config = STATUS_CONFIG[status]

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[9px] font-mono font-semibold tracking-wider',
        status === 'connected' && 'bg-[#18b76b]/10 border-[#18b76b]/25',
        status === 'connecting' && 'bg-[#D4AF37]/10 border-[#D4AF37]/25',
        status === 'disconnected' && 'bg-white/[0.04] border-white/[0.08]',
        status === 'error' && 'bg-red-500/10 border-red-500/25',
        className,
      )}
      role="status"
      aria-label={`Connection status: ${status}`}
    >
      <span className="relative flex h-1.5 w-1.5">
        {config.ping && (
          <span className={cn('animate-ping absolute inline-flex h-full w-full rounded-full opacity-75', config.ping)} />
        )}
        <span className={cn('relative inline-flex rounded-full h-1.5 w-1.5', config.dot)} />
      </span>
      <span className={config.text}>{config.label}</span>
    </div>
  )
}
