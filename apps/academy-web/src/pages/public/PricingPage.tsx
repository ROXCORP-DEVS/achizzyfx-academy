import { NavLink } from 'react-router-dom'
import { CheckCircle2, ArrowRight } from 'lucide-react'

const TIERS = [
  {
    name: 'Foundation',
    price: 'Free',
    period: '',
    desc: 'Core risk management & lot math for beginners',
    features: ['Course 1: Small-Account Survival', 'Risk Calculator', 'Trade Journal', 'Community Access', 'Basic Desk Rank'],
    cta: 'Start Free',
    highlight: false,
  },
  {
    name: 'IB Pro',
    price: 'Via Exness IB',
    period: '',
    desc: 'Full academy access through Exness partnership',
    features: ['All Foundation courses', 'Course 2: Aegis Multi-Timeframe', 'Interactive Drills (all 7 types)', 'Candle Replay', 'Live Desk Access', 'IB Verification Perk', 'Aegis Bot Trial'],
    cta: 'Link Exness IB',
    highlight: true,
  },
  {
    name: 'Elite Desk',
    price: '$50',
    period: '/month',
    desc: 'Executive cohort with 1-on-1 mentorship',
    features: ['All IB Pro features', 'Executive Cohort Access', '1-on-1 Mentor Sessions', 'Priority Gate Reviews', 'Certificate of Completion', 'Custom Lesson Requests', 'Direct Telegram Support'],
    cta: 'Enroll Elite',
    highlight: false,
  },
]

export function PricingPage() {
  return (
    <div className="px-6 py-20 md:py-28">
      <div className="mx-auto max-w-[1200px]">
        <div className="text-center mb-14">
          <span className="text-xs font-bold text-[#D4AF37] tracking-wider">ACCESS TIERS</span>
          <h1 className="mt-3 text-4xl font-extrabold text-white md:text-5xl">Choose Your Desk Level</h1>
          <p className="mx-auto mt-4 max-w-xl text-[#93A29B]">Every tier builds on the last. Start free, upgrade when you're ready to go deeper.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`relative rounded-2xl border p-8 transition-all ${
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
              <h3 className="text-xl font-bold text-white">{tier.name}</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-[#D4AF37]">{tier.price}</span>
                {tier.period && <span className="text-sm text-[#93A29B]">{tier.period}</span>}
              </div>
              <p className="mt-3 text-sm text-[#93A29B]">{tier.desc}</p>

              <ul className="mt-8 space-y-3">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-[#CFD9D4]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#18B76B]" />
                    {f}
                  </li>
                ))}
              </ul>

              <NavLink
                to="/login"
                className={`mt-8 block w-full rounded-full py-3.5 text-center text-sm font-bold transition-all hover:-translate-y-0.5 ${
                  tier.highlight
                    ? 'bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] text-[#07130D] hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]'
                    : 'border border-[#d4af37]/30 text-[#CFD9D4] hover:border-[#d4af37]/50 hover:text-white'
                }`}
              >
                {tier.cta} <ArrowRight className="ml-1 inline h-4 w-4" />
              </NavLink>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
