type AmbientBackgroundProps = {
  variant?: 'portal' | 'landing'
}

export function AmbientBackground({ variant = 'portal' }: AmbientBackgroundProps) {
  if (variant === 'landing') {
    return (
      <>
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            width: '50vw', height: '50vw', maxWidth: 640, maxHeight: 640,
            top: '-20%', left: '-10%',
            background: 'radial-gradient(circle, rgba(212, 175, 55, 0.10) 0%, rgba(212, 175, 55, 0) 70%)',
            filter: 'blur(100px)',
            animation: 'orbBreathe 11s ease-in-out infinite',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            width: '45vw', height: '45vw', maxWidth: 580, maxHeight: 580,
            bottom: '-15%', right: '-8%',
            background: 'radial-gradient(circle, rgba(24, 183, 107, 0.08) 0%, rgba(24, 183, 107, 0) 70%)',
            filter: 'blur(100px)',
            animation: 'orbBreathe 13s ease-in-out infinite reverse',
          }}
          aria-hidden="true"
        />
      </>
    )
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-[1]" aria-hidden="true">
      <div
        className="absolute rounded-full"
        style={{
          width: '40vw', height: '40vw', maxWidth: 560, maxHeight: 560,
          top: '-10%', left: '-6%',
          background: 'radial-gradient(circle, rgba(24, 183, 107, 0.12) 0%, rgba(24, 183, 107, 0) 70%)',
          filter: 'blur(100px)',
          animation: 'orbBreathe 11s ease-in-out infinite',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: '38vw', height: '38vw', maxWidth: 520, maxHeight: 520,
          bottom: '-12%', right: '-6%',
          background: 'radial-gradient(circle, rgba(212, 175, 55, 0.10) 0%, rgba(212, 175, 55, 0) 70%)',
          filter: 'blur(100px)',
          animation: 'orbBreathe 13s ease-in-out infinite reverse',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: '25vw', height: '25vw', maxWidth: 360, maxHeight: 360,
          top: '40%', left: '50%',
          transform: 'translateX(-50%)',
          background: 'radial-gradient(circle, rgba(212, 175, 55, 0.04) 0%, rgba(212, 175, 55, 0) 70%)',
          filter: 'blur(80px)',
          animation: 'orbBreathe 17s ease-in-out infinite',
        }}
      />
    </div>
  )
}
