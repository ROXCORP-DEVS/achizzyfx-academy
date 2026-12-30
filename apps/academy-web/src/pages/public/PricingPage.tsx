import { CheckCircle2, ArrowRight } from 'lucide-react'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { useOnboarding } from '@/components/onboarding/OnboardingDialog'

const TIERS = [
  {
    name: 'Foundation',
    price: '$100',
    period: '/ 3 months',
    desc: 'Core risk management & lot math for beginners',
    features: ['Course 1: Small-Account Survival', 'Risk Calculator', 'Trade Journal', 'Community Access', 'Basic Desk Rank'],
    cta: 'Enrol Foundation',
    highlight: false,
  },
  {
    name: 'IB Pro',
    price: 'Via Exness IB',
    period: '',
    desc: 'Full academy access through Exness partnership',
    features: ['All Foundation courses', 'Course 2: Aegis Multi-Timeframe', 'Interactive Drills (all 7 types)', 'Candle Replay', 'Live Desk Access', 'IB Verification Perk', 'Aegis Bot Access'],
    cta: 'Link Exness IB',
    highlight: true,
  },
  {
    name: 'Elite Desk',
    price: '$50',
    period: '/month',
    desc: 'Executive cohort with 1-on-1 mentorship',
    features: ['All IB Pro features', 'Executive Cohort Access', '1-on-1 Mentor Sessions', 'Priority Gate Reviews', 'Certificate of Completion', 'Custom Lesson Requests', 'Direct Mentor Support'],
    cta: 'Enroll Elite',
    highlight: false,
  },
]

export function PricingPage() {
  const revealRef = useScrollReveal()
  const { openOnboarding } = useOnboarding()

  return (
    <div className="px-6 py-20 md:py-28">
      <div className="mx-auto max-w-[1200px]" ref={revealRef}>
        <div className="text-center mb-14">
          <span className="reveal-up stagger-1 text-xs font-bold text-[#D4AF37] tracking-wider">ACCESS TIERS</span>
          <h1 className="reveal-up stagger-2 mt-3 text-4xl font-extrabold text-white md:text-5xl">Choose Your Desk Level</h1>
          <p className="reveal-up stagger-3 mx-auto mt-4 max-w-xl text-[#93A29B]">Every tier builds on the last. Choose your access level and complete onboarding to get started.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {TIERS.map((tier, i) => (
            <div
              key={tier.name}
              className={`reveal-up stagger-${i + 1} group relative rounded-2xl border p-8 transition-all hover:-translate-y-1 ${
                tier.highlight
                  ? 'border-[#d4af37]/40 bg-[rgba(11,28,21,0.95)] shadow-[0_0_32px_rgba(212,175,55,0.1)] hover:shadow-[0_0_48px_rgba(212,175,55,0.2)] hover:border-[#d4af37]/60'
                  : 'border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] hover:border-[#d4af37]/30 hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)]'
              } backdrop-blur-sm`}
            >
              {/* Specular sweep on featured tier */}
              {tier.highlight && (
                <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none" aria-hidden="true">
                  <div className="absolute inset-0 opacity-30" style={{ background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.08) 55%, transparent 60%)', animation: 'specularSweep 6s ease-in-out infinite' }} />
                </div>
              )}

              {tier.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] px-4 py-1 text-[10px] font-bold text-[#07130D] tracking-wider shadow-[0_4px_12px_rgba(212,175,55,0.3)]">
                  MOST POPULAR
                </div>
              )}
              <h3 className="relative text-xl font-bold text-white">{tier.name}</h3>
              <div className="relative mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-[#D4AF37]">{tier.price}</span>
                {tier.period && <span className="text-sm text-[#93A29B]">{tier.period}</span>}
              </div>
              <p className="relative mt-3 text-sm text-[#93A29B]">{tier.desc}</p>

              <ul className="relative mt-8 space-y-3">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-[#CFD9D4]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#18B76B]" />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => openOnboarding()}
                className={`relative mt-8 block w-full rounded-full py-3.5 text-center text-sm font-bold transition-all hover:-translate-y-0.5 ${
                  tier.highlight
                    ? 'bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] text-[#07130D] hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]'
                    : 'border border-[#d4af37]/30 text-[#CFD9D4] hover:border-[#d4af37]/50 hover:text-white hover:bg-[#d4af37]/5'
                }`}
              >
                {tier.cta} <ArrowRight className="ml-1 inline h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
