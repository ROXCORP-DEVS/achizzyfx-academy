interface ConfidenceMeterProps {
  value: number
  size?: number
  strokeWidth?: number
  className?: string
}

export function ConfidenceMeter({ value, size = 48, strokeWidth = 4, className = '' }: ConfidenceMeterProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (value / 100) * circumference

  const getColor = (v: number) => {
    if (v >= 80) return '#18b76b'
    if (v >= 60) return '#d4af37'
    if (v >= 40) return '#f59e0b'
    return '#DC2626'
  }

  const color = getColor(value)

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(212, 175, 55, 0.1)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <span className="absolute text-xs font-bold tabular-nums" style={{ color }}>
        {Math.round(value)}
      </span>
    </div>
  )
}
