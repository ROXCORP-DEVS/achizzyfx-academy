import { Shield, GraduationCap, BookOpen, Trophy, Users, ArrowRight, ExternalLink, CheckCircle2, Zap, BarChart3, Target } from 'lucide-react'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { useOnboarding } from '@/components/onboarding/OnboardingDialog'
import { KnowledgeCanvas } from '@/components/shared/KnowledgeCanvas'
import { AmbientBackground } from '@/components/shared/AmbientBackground'
import { FeatureShowcase } from '@/components/public/FeatureShowcase'
import { TestimonialCarousel } from '@/components/public/TestimonialCarousel'
import { StatsCounter } from '@/components/public/StatsCounter'
import { RiskPreview } from '@/components/public/RiskPreview'

const FEATURES = [
  { icon: Target, title: 'Risk-First Curriculum', desc: 'Master 0.01 micro lot sizing before risking live capital. Built for $20–$200 accounts.' },
  { icon: Zap, title: 'Interactive Drills', desc: 'Slider risk labs, candle replay, setup swipe, news shock — learn by doing, not watching.' },
  { icon: BarChart3, title: 'Discipline Scoring', desc: 'Track plan adherence, emotion tags, and R-multiples. Earn desk ranks through consistency.' },
  { icon: Trophy, title: 'Progression Gates', desc: 'Pass checkpoint exams with 80%+ accuracy to unlock the next phase and earn certificates.' },
  { icon: Users, title: 'Live Mentorship', desc: 'Weekly live desks, gate reviews by mentors, and community trade analysis channels.' },
  { icon: BookOpen, title: 'Offline-Ready', desc: 'Course bundles sync for offline access. Learn anywhere, progress syncs when reconnected.' },
]

const TIERS = [
  { name: 'Foundation', price: '$100', period: '/ 3 months', desc: 'Core risk management & lot math', features: ['Course 1: Small-Account Survival', 'Risk Calculator', 'Trade Journal', 'Community Access'], cta: 'Enrol Foundation', highlight: false },
  { name: 'IB Pro', price: 'Via Exness IB', period: '', desc: 'Full academy + live signals', features: ['All Foundation courses', 'Aegis Filter Drills', 'Candle Replay', 'Live Desk Access', 'IB Verification Perk'], cta: 'Link Exness IB', highlight: true },
  { name: 'Elite Desk', price: '$50', period: '/mo', desc: 'Executive cohort + 1-on-1', features: ['All IB Pro features', 'Executive Cohort', '1-on-1 Mentor Sessions', 'Priority Gate Reviews', 'Certificate of Completion'], cta: 'Enrol Elite', highlight: false },
]

export function LandingPage() {
  const sectionRef = useScrollReveal()
  const { openOnboarding } = useOnboarding()

  return (
    <div ref={sectionRef}>
      {/* ═══ HERO ═══════════════════════════════════════════════════════════ */}
      <section aria-labelledby="academy-hero-thesis" className="relative isolate overflow-hidden px-6 py-16 md:py-20 lg:py-24">
        {/* Knowledge network canvas */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <KnowledgeCanvas />
        </div>

        {/* Animated grid background */}
        <div className="absolute inset-0 bg-grid bg-grid-mask pointer-events-none" aria-hidden="true" />

        {/* Ambient glow orbs */}
        <AmbientBackground variant="landing" />

        {/* Specular sweep overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 opacity-30" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(212, 175, 55, 0.03) 45%, rgba(255, 255, 255, 0.05) 50%, rgba(212, 175, 55, 0.03) 55%, transparent 100%)', animation: 'specularSweep 8s ease-in-out infinite', animationDelay: '1s' }} />
        </div>

        <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(380px,0.95fr)] lg:gap-12">
          <div className="max-w-[620px]">
            <p className="login-reveal-up text-xs font-bold tracking-[0.18em] text-[#F0D98C]">
              ACHIZZYFX ACADEMY
            </p>
            <h1 id="academy-hero-thesis" className="login-reveal-up mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-[4.25rem] lg:leading-[1.08]" style={{ animationDelay: '120ms' }}>
              Learn forex.<br />
              <span className="text-[#D4AF37]">Put risk first.</span>
            </h1>

            <p className="login-reveal-up mt-6 max-w-[58ch] text-base leading-relaxed text-[#CFD9D4] md:text-lg" style={{ animationDelay: '240ms' }}>
              Build your trading foundation through practical risk labs, market replay drills, and a clear learning path.
            </p>

            <div className="login-reveal-up mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '360ms' }}>
            <button
              type="button"
              id="academy-primary-action"
              onClick={() => openOnboarding()}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(212,175,55,0.28)]"
              style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
            >
              Start onboarding
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <a
              href="https://achizzyfx.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#d4af37]/30 px-7 py-3.5 text-sm font-bold text-[#CFD9D4] transition-colors hover:border-[#d4af37]/60 hover:bg-[#12291F] hover:text-white"
            >
              Explore AchizzyFX <ExternalLink className="h-4 w-4" />
            </a>
          </div>

            <div className="login-reveal-up mt-9 flex flex-wrap gap-x-5 gap-y-3 text-xs font-medium text-[#CFD9D4]" style={{ animationDelay: '480ms' }}>
              <span className="flex items-center gap-2"><Shield className="h-4 w-4 text-[#18B76B]" /> Risk-first lessons</span>
              <span className="flex items-center gap-2"><GraduationCap className="h-4 w-4 text-[#D4AF37]" /> Guided learning path</span>
              <span className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-[#18B76B]" /> Interactive practice</span>
            </div>
          </div>

          <div className="relative mx-auto flex min-h-[330px] w-full max-w-[520px] items-center justify-center sm:min-h-[420px]" aria-label="AchizzyFX Academy learning approach">
            <div className="absolute inset-5 rounded-[2rem] border border-[#d4af37]/15 bg-[#0B1C15]/70" aria-hidden="true" />
            <div className="absolute inset-5 bg-grid bg-grid-mask opacity-50" aria-hidden="true" />
            <div className="absolute inset-x-10 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#18B76B]/40 to-transparent" aria-hidden="true" />
            <div className="relative z-10 flex h-[280px] w-[280px] items-center justify-center sm:h-[360px] sm:w-[360px]">
              <div className="absolute inset-2 rounded-full border border-[#D4AF37]/15" aria-hidden="true" />
              <div className="absolute inset-8 rounded-full border border-[#18B76B]/20" aria-hidden="true" />
              <img
                src="/brand/achizzyfx-academy-mark.png"
                alt="AchizzyFX Academy eagle emblem"
                className="relative h-full w-full object-contain drop-shadow-[0_16px_28px_rgba(0,0,0,0.35)]"
              />
            </div>
            <div className="absolute bottom-5 left-5 right-5 z-20 grid grid-cols-3 divide-x divide-[#d4af37]/15 rounded-xl border border-[#d4af37]/20 bg-[#07130D]/95 py-3 text-center sm:bottom-8 sm:left-8 sm:right-8">
              <span className="px-2 text-[10px] font-bold tracking-[0.12em] text-[#CFD9D4] sm:text-xs">LEARN</span>
              <span className="px-2 text-[10px] font-bold tracking-[0.12em] text-[#F0D98C] sm:text-xs">PRACTISE</span>
              <span className="px-2 text-[10px] font-bold tracking-[0.12em] text-[#CFD9D4] sm:text-xs">REVIEW</span>
            </div>
          </div>
        </div>
      </section>

      <RiskPreview />

      {/* ═══ STATS ══════════════════════════════════════════════════════════ */}
      <StatsCounter />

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

      {/* ═══ FEATURE SHOWCASE ═══════════════════════════════════════════════ */}
      <FeatureShowcase />

      {/* ═══ HOW IT WORKS ═══════════════════════════════════════════════════ */}
      <section className="border-y border-[#d4af37]/10 bg-[#0B1C15]/30 px-6 py-24 md:py-32">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-16 reveal-up">
            <span className="eyebrow">THE PATH</span>
            <h2 className="mt-2 text-3xl font-extrabold text-white md:text-4xl tracking-tight">From Zero to Desk-Ready</h2>
          </div>

          <div className="grid gap-8 md:grid-cols-4">
            {[
              { step: '01', title: 'Enrol', desc: 'Begin with Small-Account Survival. Learn lot math and risk basics.' },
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

      {/* ═══ TESTIMONIALS ═══════════════════════════════════════════════════ */}
      <TestimonialCarousel />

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
                    {tier.period && <span className="text-xs text-[#93A29B]">{tier.period}</span>}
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

                  <button
                    type="button"
                    onClick={() => openOnboarding()}
                    className={`mt-7 block w-full rounded-full py-3.5 text-center text-sm font-bold transition-all hover:-translate-y-0.5 ${
                      tier.highlight
                        ? 'bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] text-[#07130D] hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]'
                        : 'border border-[#d4af37]/25 text-[#CFD9D4] hover:border-[#d4af37]/50 hover:text-white hover:bg-[#12291F]/50'
                    }`}
                  >
                    {tier.cta}
                  </button>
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
          <button
            type="button"
            onClick={() => openOnboarding()}
            className="group mt-10 inline-flex items-center gap-2 rounded-full px-10 py-4 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(212,175,55,0.35)]"
            style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
          >
            Begin Onboarding
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </section>
    </div>
  )
}
