import { useEffect, useState, useRef } from 'react'
import { Shield, GraduationCap, BookOpen, Trophy, Users, ArrowRight, ExternalLink, CheckCircle2, Zap, BarChart3, Target, Play, Star } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useScrollReveal } from '@/hooks/useScrollReveal'

const STATS = [
  { value: '2,400+', label: 'Active Traders' },
  { value: '94%', label: 'Discipline Score Avg' },
  { value: '7', label: 'Interactive Block Types' },
  { value: '4', label: 'Phase Progression' },
]

const FEATURES = [
  { icon: Target, title: 'Risk-First Curriculum', desc: 'Master 0.01 micro lot sizing before risking live capital. Built for $20–$200 accounts.' },
  { icon: Zap, title: 'Interactive Drills', desc: 'Slider risk labs, candle replay, setup swipe, news shock — learn by doing, not watching.' },
  { icon: BarChart3, title: 'Discipline Scoring', desc: 'Track plan adherence, emotion tags, and R-multiples. Earn desk ranks through consistency.' },
  { icon: Trophy, title: 'Progression Gates', desc: 'Pass checkpoint exams with 80%+ accuracy to unlock the next phase and earn certificates.' },
  { icon: Users, title: 'Live Mentorship', desc: 'Weekly live desks, gate reviews by mentors, and community trade analysis channels.' },
  { icon: BookOpen, title: 'Offline-Ready', desc: 'Course bundles sync for offline access. Learn anywhere, progress syncs when reconnected.' },
]

const TIERS = [
  { name: 'Foundation', price: 'Free', desc: 'Core risk management & lot math', features: ['Course 1: Small-Account Survival', 'Risk Calculator', 'Trade Journal', 'Community Access'], cta: 'Start Free', highlight: false },
  { name: 'IB Pro', price: 'Via Exness IB', desc: 'Full academy + live signals', features: ['All Foundation courses', 'Aegis Filter Drills', 'Candle Replay', 'Live Desk Access', 'IB Verification Perk'], cta: 'Link Exness IB', highlight: true },
  { name: 'Elite Desk', price: '$50/mo', desc: 'Executive cohort + 1-on-1', features: ['All IB Pro features', 'Executive Cohort', '1-on-1 Mentor Sessions', 'Priority Gate Reviews', 'Certificate of Completion'], cta: 'Enroll Elite', highlight: false },
]

const TICKER_ITEMS = [
  { pair: 'XAUUSD', change: '+1.24%', up: true },
  { pair: 'EURUSD', change: '-0.18%', up: false },
  { pair: 'GBPUSD', change: '+0.32%', up: true },
  { pair: 'US30', change: '+0.67%', up: true },
  { pair: 'NAS100', change: '-0.42%', up: false },
  { pair: 'BTCUSD', change: '+2.15%', up: true },
]

function AnimatedCounter({ value }: { value: string }) {
  const [display, setDisplay] = useState('0')
  const ref = useRef<HTMLSpanElement>(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !hasAnimated.current) {
        hasAnimated.current = true
        const numericPart = value.replace(/[^0-9.]/g, '')
        const suffix = value.replace(/[0-9.]/g, '')
        const target = parseFloat(numericPart)
        if (isNaN(target)) { setDisplay(value); return }

        const duration = 1200
        const start = performance.now()
        const step = (now: number) => {
          const progress = Math.min((now - start) / duration, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          const current = Math.round(target * eased)
          setDisplay(current.toLocaleString() + suffix)
          if (progress < 1) requestAnimationFrame(step)
          else setDisplay(value)
        }
        requestAnimationFrame(step)
      }
    }, { threshold: 0.5 })

    observer.observe(el)
    return () => observer.disconnect()
  }, [value])

  return <span ref={ref}>{display}</span>
}

export function LandingPage() {
  const sectionRef = useScrollReveal()

  return (
    <div ref={sectionRef}>
      {/* ═══ HERO ═══════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden px-6 py-24 md:py-36 lg:py-44">
        {/* Animated grid background */}
        <div className="absolute inset-0 bg-grid bg-grid-mask pointer-events-none" aria-hidden="true" />

        {/* Ambient glow orbs */}
        <div className="absolute rounded-full pointer-events-none" style={{ width: '50vw', height: '50vw', maxWidth: 640, maxHeight: 640, top: '-20%', left: '-10%', background: 'radial-gradient(circle, rgba(212, 175, 55, 0.10) 0%, rgba(212, 175, 55, 0) 70%)', filter: 'blur(100px)', animation: 'orbBreathe 11s ease-in-out infinite' }} aria-hidden="true" />
        <div className="absolute rounded-full pointer-events-none" style={{ width: '45vw', height: '45vw', maxWidth: 580, maxHeight: 580, bottom: '-15%', right: '-8%', background: 'radial-gradient(circle, rgba(24, 183, 107, 0.08) 0%, rgba(24, 183, 107, 0) 70%)', filter: 'blur(100px)', animation: 'orbBreathe 13s ease-in-out infinite reverse' }} aria-hidden="true" />

        {/* Specular sweep overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 opacity-30" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(212, 175, 55, 0.03) 45%, rgba(255, 255, 255, 0.05) 50%, rgba(212, 175, 55, 0.03) 55%, transparent 100%)', animation: 'specularSweep 8s ease-in-out infinite', animationDelay: '1s' }} />
        </div>

        <div className="relative mx-auto max-w-[1200px] text-center">
          <div className="login-reveal-up" style={{ animationDelay: '0ms' }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-5 py-2 text-xs font-bold text-[#f3d97d] tracking-wider">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#18b76b] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#18b76b]" />
              </span>
              DISCIPLINE-FIRST FOREX EDUCATION
            </span>
          </div>

          <h1 className="login-reveal-up text-4xl font-extrabold tracking-tight text-white md:text-6xl lg:text-7xl mt-8" style={{ animationDelay: '120ms' }}>
            Learn to Trade<br />
            <span className="bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] bg-clip-text text-transparent">Without Blowing Up</span>
          </h1>

          <p className="login-reveal-up mx-auto mt-6 max-w-2xl text-lg text-[#CFD9D4]/90 md:text-xl leading-relaxed" style={{ animationDelay: '240ms' }}>
            Interactive drills, progression-gated courses, and live mentorship.
            From $20 account survival to Aegis-certified desk pro — master risk before reward.
          </p>

          <div className="login-reveal-up mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center" style={{ animationDelay: '360ms' }}>
            <NavLink
              to="/login"
              className="group inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(212,175,55,0.35)]"
              style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
            >
              Start Learning Free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </NavLink>
            <a
              href="https://achizzyfx.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/25 bg-[#12291F]/80 px-8 py-4 text-sm font-bold text-[#CFD9D4] transition-all hover:border-[#d4af37]/50 hover:text-white hover:bg-[#12291F] backdrop-blur-sm"
            >
              Visit Main Site <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          {/* Trust badges */}
          <div className="login-reveal-up mt-14 flex flex-wrap items-center justify-center gap-6 text-xs text-[#93A29B]/70" style={{ animationDelay: '500ms' }}>
            <span className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5 text-[#18b76b]" /> Risk-First Method</span>
            <span className="h-3 w-px bg-[#d4af37]/20" />
            <span className="flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5 text-[#D4AF37]" /> Progression-Gated</span>
            <span className="h-3 w-px bg-[#d4af37]/20" />
            <span className="flex items-center gap-1.5"><Star className="h-3.5 w-3.5 text-[#F0D98C]" /> Built for Nigerian Traders</span>
          </div>
        </div>
      </section>

      {/* ═══ LIVE TICKER STRIP ══════════════════════════════════════════════ */}
      <div className="relative overflow-hidden border-y border-[#d4af37]/10 bg-[#0B1C15]/60">
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-[#0B1C15] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[#0B1C15] to-transparent z-10 pointer-events-none" />
        <div className="flex animate-ticker">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((t, i) => (
            <div key={i} className="flex items-center gap-2.5 px-6 py-3 whitespace-nowrap border-r border-[#d4af37]/5">
              <span className="text-xs font-bold text-white font-mono tracking-wider">{t.pair}</span>
              <span className={`text-xs font-mono font-semibold ${t.up ? 'text-[#3FE39C]' : 'text-[#FF7A8A]'}`}>{t.change}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ STATS ══════════════════════════════════════════════════════════ */}
      <section className="border-b border-[#d4af37]/10 bg-[#0B1C15]/30">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-4 px-6 py-10 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="reveal-up text-center group">
              <div className="text-2xl font-extrabold text-[#D4AF37] md:text-3xl transition-transform group-hover:scale-105">
                <AnimatedCounter value={s.value} />
              </div>
              <div className="mt-1.5 text-xs font-mono text-[#93A29B] tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ FEATURES ═══════════════════════════════════════════════════════ */}
      <section className="px-6 py-24 md:py-32 relative">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.04) 0%, transparent 50%)' }} aria-hidden="true" />

        <div className="mx-auto max-w-[1200px] relative">
          <div className="text-center mb-16 reveal-up">
            <span className="eyebrow">WHY ACHIZZYFX ACADEMY</span>
            <h2 className="mt-2 text-3xl font-extrabold text-white md:text-4xl lg:text-5xl tracking-tight">Built for Nigerian Retail Traders</h2>
            <p className="mx-auto mt-5 max-w-xl text-[#93A29B] text-lg leading-relaxed">Not another course of passive videos. Interactive drills that force you to think like a risk manager before you think like a trader.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => {
              const Icon = f.icon
              return (
                <div
                  key={f.title}
                  className={`reveal-up stagger-${i + 1} group relative rounded-2xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-7 backdrop-blur-sm overflow-hidden transition-all hover:border-[#d4af37]/30 hover:shadow-[0_16px_48px_rgba(0,0,0,0.3)] hover:-translate-y-1`}
                >
                  {/* Hover glow */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.06) 0%, transparent 60%)' }} />

                  <div className="relative">
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4af37]/10 border border-[#d4af37]/20 transition-all group-hover:border-[#d4af37]/40 group-hover:shadow-[0_0_16px_rgba(212,175,55,0.15)]">
                      <Icon className="h-6 w-6 text-[#D4AF37]" />
                    </div>
                    <h3 className="text-lg font-bold text-white group-hover:text-[#F0D98C] transition-colors">{f.title}</h3>
                    <p className="mt-2.5 text-sm text-[#93A29B] leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══════════════════════════════════════════════════ */}
      <section className="border-y border-[#d4af37]/10 bg-[#0B1C15]/30 px-6 py-24 md:py-32">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-16 reveal-up">
            <span className="eyebrow">THE PATH</span>
            <h2 className="mt-2 text-3xl font-extrabold text-white md:text-4xl tracking-tight">From Zero to Desk-Ready</h2>
          </div>

          <div className="grid gap-8 md:grid-cols-4">
            {[
              { step: '01', title: 'Start Free', desc: 'Begin with Small-Account Survival. Learn lot math and risk basics.' },
              { step: '02', title: 'Practice Drills', desc: 'Interactive labs: slider risks, candle replay, setup recognition.' },
              { step: '03', title: 'Pass Gates', desc: 'Score 80%+ on checkpoint exams to unlock the next phase.' },
              { step: '04', title: 'Go Live', desc: 'Trade with discipline on real accounts. Join the live desk.' },
            ].map((item, i) => (
              <div key={item.step} className={`reveal-up stagger-${i + 1} relative text-center group`}>
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#d4af37]/25 bg-[#d4af37]/5 transition-all group-hover:border-[#d4af37]/50 group-hover:shadow-[0_0_20px_rgba(212,175,55,0.15)]">
                  <span className="text-lg font-extrabold text-[#D4AF37] font-mono">{item.step}</span>
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-[#93A29B] leading-relaxed">{item.desc}</p>
                {i < 3 && (
                  <div className="hidden md:block absolute top-7 -right-4 text-[#d4af37]/20">
                    <ArrowRight className="h-5 w-5" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PRICING ════════════════════════════════════════════════════════ */}
      <section className="px-6 py-24 md:py-32 relative">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 20% 80%, rgba(24, 183, 107, 0.04) 0%, transparent 50%)' }} aria-hidden="true" />

        <div className="mx-auto max-w-[1200px] relative">
          <div className="text-center mb-16 reveal-up">
            <span className="eyebrow">ACCESS TIERS</span>
            <h2 className="mt-2 text-3xl font-extrabold text-white md:text-4xl tracking-tight">Choose Your Desk Level</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3 items-start">
            {TIERS.map((tier, i) => (
              <div
                key={tier.name}
                className={`reveal-up stagger-${i + 1} relative rounded-2xl border p-8 transition-all hover:-translate-y-1 overflow-hidden ${
                  tier.highlight
                    ? 'border-[#d4af37]/40 bg-[rgba(11,28,21,0.95)] shadow-[0_0_40px_rgba(212,175,55,0.08)]'
                    : 'border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)]'
                } backdrop-blur-sm`}
              >
                {/* Specular sweep on featured */}
                {tier.highlight && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                    <div className="absolute inset-0 opacity-40" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(212, 175, 55, 0.04) 45%, rgba(255, 255, 255, 0.06) 50%, rgba(212, 175, 55, 0.04) 55%, transparent 100%)', animation: 'specularSweep 6s ease-in-out infinite', animationDelay: '2s' }} />
                  </div>
                )}

                {tier.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] px-4 py-1 text-[10px] font-bold text-[#07130D] tracking-wider shadow-[0_4px_12px_rgba(212,175,55,0.3)]">
                    MOST POPULAR
                  </div>
                )}

                <div className="relative">
                  <h3 className="text-lg font-bold text-white">{tier.name}</h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-[#D4AF37]">{tier.price}</span>
                  </div>
                  <p className="mt-2 text-sm text-[#93A29B]">{tier.desc}</p>

                  <ul className="mt-7 space-y-3">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-[#CFD9D4]">
                        <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${tier.highlight ? 'text-[#D4AF37]' : 'text-[#18B76B]'}`} />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <NavLink
                    to="/login"
                    className={`mt-7 block w-full rounded-full py-3.5 text-center text-sm font-bold transition-all hover:-translate-y-0.5 ${
                      tier.highlight
                        ? 'bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] text-[#07130D] hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]'
                        : 'border border-[#d4af37]/25 text-[#CFD9D4] hover:border-[#d4af37]/50 hover:text-white hover:bg-[#12291F]/50'
                    }`}
                  >
                    {tier.cta}
                  </NavLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA ══════════════════════════════════════════════════════ */}
      <section className="relative border-t border-[#d4af37]/10 px-6 py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.06) 0%, transparent 60%)' }} aria-hidden="true" />

        <div className="mx-auto max-w-[800px] text-center relative reveal-up">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#d4af37]/25 bg-[#d4af37]/5 animate-float-bob">
            <GraduationCap className="h-8 w-8 text-[#D4AF37]" />
          </div>
          <h2 className="text-3xl font-extrabold text-white md:text-4xl tracking-tight">Ready to Trade with Discipline?</h2>
          <p className="mt-4 text-lg text-[#93A29B]">Join 2,400+ traders learning risk-first at AchizzyFX Academy.</p>
          <NavLink
            to="/login"
            className="group mt-10 inline-flex items-center gap-2 rounded-full px-10 py-4 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(212,175,55,0.35)]"
            style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
          >
            Enroll Now — It's Free
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </NavLink>
        </div>
      </section>
    </div>
  )
}
