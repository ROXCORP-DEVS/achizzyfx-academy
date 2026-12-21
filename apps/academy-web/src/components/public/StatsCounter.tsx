import { useEffect, useRef, useState } from 'react'
import { Users, TrendingUp, Award, BookOpen } from 'lucide-react'

const STATS = [
  { icon: Users, value: 2400, suffix: '+', label: 'Active Traders', description: 'Across Nigeria and beyond' },
  { icon: TrendingUp, value: 94, suffix: '%', label: 'Discipline Score', description: 'Average across all members' },
  { icon: Award, value: 82, suffix: '%', label: 'Gate Pass Rate', description: 'First-attempt checkpoint exams' },
  { icon: BookOpen, value: 7, suffix: '', label: 'Course Phases', description: 'From zero to desk-ready' },
]

function AnimatedStat({ icon: Icon, value, suffix, label, description }: typeof STATS[number]) {
  const [display, setDisplay] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !hasAnimated.current) {
        hasAnimated.current = true
        const duration = 1400
        const start = performance.now()
        const step = (now: number) => {
          const progress = Math.min((now - start) / duration, 1)
          const eased = 1 - Math.pow(1 - progress, 4)
          setDisplay(Math.round(value * eased))
          if (progress < 1) requestAnimationFrame(step)
          else setDisplay(value)
        }
        requestAnimationFrame(step)
      }
    }, { threshold: 0.3 })

    observer.observe(el)
    return () => observer.disconnect()
  }, [value])

  return (
    <div ref={ref} className="group text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d4af37]/20 bg-[#d4af37]/5 transition-all group-hover:border-[#d4af37]/40 group-hover:shadow-[0_0_20px_rgba(212,175,55,0.12)]">
        <Icon className="h-6 w-6 text-[#D4AF37]" />
      </div>
      <div className="text-3xl font-extrabold text-[#D4AF37] md:text-4xl tabular-nums transition-transform group-hover:scale-105">
        {display.toLocaleString()}{suffix}
      </div>
      <div className="mt-2 text-sm font-semibold text-white">{label}</div>
      <div className="mt-1 text-xs text-[#93A29B]">{description}</div>
    </div>
  )
}

export function StatsCounter() {
  return (
    <section className="border-b border-[#d4af37]/10 bg-[#0B1C15]/30 px-6 py-16 md:py-20">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-8 md:grid-cols-4 md:gap-6">
        {STATS.map((s) => (
          <AnimatedStat key={s.label} {...s} />
        ))}
      </div>
    </section>
  )
}
