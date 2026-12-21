import { Shield, GraduationCap, BookOpen, Trophy, Users, ArrowRight, ExternalLink, CheckCircle2, Zap, BarChart3, Target } from 'lucide-react'
import { NavLink } from 'react-router-dom'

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

export function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-20 md:py-32">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 30% 20%, rgba(212, 175, 55, 0.08) 0%, transparent 50%)' }} aria-hidden="true" />
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 70% 80%, rgba(24, 183, 107, 0.06) 0%, transparent 50%)' }} aria-hidden="true" />

        <div className="relative mx-auto max-w-[1200px] text-center">
          <div className="login-reveal-up" style={{ animationDelay: '0ms' }}>
            <span className="inline-block rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-4 py-1.5 text-xs font-bold text-[#f3d97d] tracking-wider mb-6">
              DISCIPLINE-FIRST FOREX EDUCATION
            </span>
          </div>

          <h1 className="login-reveal-up text-4xl font-extrabold tracking-tight text-white md:text-6xl lg:text-7xl" style={{ animationDelay: '100ms' }}>
            Learn to Trade<br />
            <span className="bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] bg-clip-text text-transparent">Without Blowing Up</span>
          </h1>

          <p className="login-reveal-up mx-auto mt-6 max-w-2xl text-lg text-[#CFD9D4] md:text-xl" style={{ animationDelay: '200ms' }}>
            Interactive drills, progression-gated courses, and live mentorship.
            From $20 account survival to Aegis-certified desk pro — master risk before reward.
          </p>

          <div className="login-reveal-up mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center" style={{ animationDelay: '300ms' }}>
            <NavLink
              to="/login"
              className="inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]"
              style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
            >
              Start Learning Free <ArrowRight className="h-4 w-4" />
            </NavLink>
            <a
              href="https://achizzyfx.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#12291F] px-8 py-3.5 text-sm font-bold text-[#CFD9D4] transition-all hover:border-[#d4af37]/50 hover:text-white"
            >
              Visit Main Site <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-[#d4af37]/10 bg-[#0B1C15]/50">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-4 px-6 py-8 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl font-extrabold text-[#D4AF37] md:text-3xl">{s.value}</div>
              <div className="mt-1 text-xs font-mono text-[#93A29B] tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-14">
            <span className="text-xs font-bold text-[#D4AF37] tracking-wider">WHY ACHIZZYFX ACADEMY</span>
            <h2 className="mt-3 text-3xl font-extrabold text-white md:text-4xl">Built for Nigerian Retail Traders</h2>
            <p className="mx-auto mt-4 max-w-xl text-[#93A29B]">Not another course of passive videos. Interactive drills that force you to think like a risk manager before you think like a trader.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => {
              const Icon = f.icon
              return (
                <div
                  key={f.title}
                  className={`reveal-up stagger-${i + 1} group rounded-2xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm transition-all hover:border-[#d4af37]/30 hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)]`}
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#d4af37]/10 border border-[#d4af37]/20">
                    <Icon className="h-5 w-5 text-[#D4AF37]" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm text-[#93A29B] leading-relaxed">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-[#d4af37]/10 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-14">
            <span className="text-xs font-bold text-[#D4AF37] tracking-wider">ACCESS TIERS</span>
            <h2 className="mt-3 text-3xl font-extrabold text-white md:text-4xl">Choose Your Desk Level</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`relative rounded-2xl border p-6 transition-all ${
                  tier.highlight
                    ? 'border-[#d4af37]/40 bg-[rgba(11,28,21,0.95)] shadow-[0_0_32px_rgba(212,175,55,0.1)]'
                    : 'border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)]'
                } backdrop-blur-sm`}
              >
                {tier.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] px-4 py-1 text-[10px] font-bold text-[#07130D] tracking-wider">
                    MOST POPULAR
                  </div>
                )}
                <h3 className="text-lg font-bold text-white">{tier.name}</h3>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-[#D4AF37]">{tier.price}</span>
                </div>
                <p className="mt-2 text-sm text-[#93A29B]">{tier.desc}</p>
                <ul className="mt-6 space-y-3">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-[#CFD9D4]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#18B76B]" />
                      {f}
                    </li>
                  ))}
                </ul>
                <NavLink
                  to="/login"
                  className={`mt-6 block w-full rounded-full py-3 text-center text-sm font-bold transition-all hover:-translate-y-0.5 ${
                    tier.highlight
                      ? 'bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] text-[#07130D] hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]'
                      : 'border border-[#d4af37]/30 text-[#CFD9D4] hover:border-[#d4af37]/50 hover:text-white'
                  }`}
                >
                  {tier.cta}
                </NavLink>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-[800px] text-center">
          <h2 className="text-3xl font-extrabold text-white md:text-4xl">Ready to Trade with Discipline?</h2>
          <p className="mt-4 text-[#93A29B]">Join 2,400+ traders learning risk-first at AchizzyFX Academy.</p>
          <NavLink
            to="/login"
            className="mt-8 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]"
            style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
          >
            Enroll Now — It's Free <ArrowRight className="h-4 w-4" />
          </NavLink>
        </div>
      </section>
    </div>
  )
}
