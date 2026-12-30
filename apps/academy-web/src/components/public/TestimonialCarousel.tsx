import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react'

const TESTIMONIALS = [
  {
    name: 'Chinedu O.',
    role: 'IB Pro Member',
    location: 'Lagos, Nigeria',
    text: 'I blew two accounts before finding AchizzyFX. The risk-first approach changed everything. Passed Phase 2 gate on my second attempt and now I actually enjoy the discipline.',
    rating: 5,
    initials: 'CO',
  },
  {
    name: 'Amina B.',
    role: 'Elite Desk',
    location: 'Abuja, Nigeria',
    text: 'The live desk sessions are worth it alone. Having a mentor review my trades in real-time accelerated my learning by months. The discipline scoring keeps me honest.',
    rating: 5,
    initials: 'AB',
  },
  {
    name: 'Tunde A.',
    role: 'IB Pro Member',
    location: 'Port Harcourt, Nigeria',
    text: 'Started with the Foundation track while managing a $50 account. The candle replay drill is addictive — in a good way. My win rate went from 38% to 61% in two months.',
    rating: 5,
    initials: 'TA',
  },
  {
    name: 'Fatima Y.',
    role: 'Foundation',
    location: 'Kano, Nigeria',
    text: 'Finally a platform that understands Nigerian traders. The lot sizing drills for small accounts are exactly what I needed. No more overleveraging out of impatience.',
    rating: 4,
    initials: 'FY',
  },
]

export function TestimonialCarousel() {
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % TESTIMONIALS.length)
  }, [])

  const prev = useCallback(() => {
    setCurrent((c) => (c - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
  }, [])

  useEffect(() => {
    if (isPaused) return
    const timer = setInterval(next, 6000)
    return () => clearInterval(timer)
  }, [isPaused, next])

  const t = TESTIMONIALS[current]

  return (
    <section
      className="relative border-y border-[#d4af37]/10 px-6 py-24 md:py-32 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.04) 0%, transparent 60%)' }} aria-hidden="true" />

      <div className="mx-auto max-w-[800px] relative">
        <div className="text-center mb-12 reveal-up">
          <span className="eyebrow">TRADER STORIES</span>
          <h2 className="mt-2 text-3xl font-extrabold text-white md:text-4xl tracking-tight">From the Desk</h2>
        </div>

        <div className="relative reveal-up">
          {/* Quote mark */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 opacity-10">
            <Quote className="h-16 w-16 text-[#D4AF37]" fill="currentColor" stroke="none" />
          </div>

          {/* Card */}
          <div className="relative rounded-2xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-8 md:p-12 backdrop-blur-sm text-center transition-all duration-500">
            <div className="flex justify-center gap-1 mb-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    'h-4 w-4',
                    i < t.rating ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-[#93A29B]/30',
                  )}
                />
              ))}
            </div>

            <blockquote className="text-lg md:text-xl text-[#CFD9D4] leading-relaxed italic">
              "{t.text}"
            </blockquote>

            <div className="mt-8 flex flex-col items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#d4af37]/10 border border-[#d4af37]/25 text-sm font-bold text-[#D4AF37]">
                {t.initials}
              </div>
              <div>
                <div className="text-sm font-bold text-white">{t.name}</div>
                <div className="text-xs text-[#93A29B]">{t.role} &middot; {t.location}</div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={prev}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/15 bg-[#0B1C15]/80 text-[#93A29B] transition-all hover:border-[#d4af37]/40 hover:text-white"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex gap-2">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={cn(
                    'h-2 rounded-full transition-all duration-300',
                    i === current ? 'w-6 bg-[#D4AF37]' : 'w-2 bg-[#93A29B]/30 hover:bg-[#93A29B]/50',
                  )}
                  aria-label={`Go to testimonial ${i + 1}`}
                />
              ))}
            </div>

            <button
              onClick={next}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/15 bg-[#0B1C15]/80 text-[#93A29B] transition-all hover:border-[#d4af37]/40 hover:text-white"
              aria-label="Next testimonial"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
