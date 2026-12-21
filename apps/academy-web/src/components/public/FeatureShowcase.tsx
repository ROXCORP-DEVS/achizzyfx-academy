import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import { TrendingUp, Bot, BookOpen, ArrowRight, Shield, BarChart3, Zap, Target } from 'lucide-react'

const TABS = [
  {
    key: 'signals',
    label: 'Signals',
    icon: TrendingUp,
    tagline: 'Real-time Aegis Filter alerts',
    description: 'Institutional-grade signals with entry, SL, and TP levels. Every alert includes confidence score, risk/reward ratio, and Aegis Filter validation status.',
    features: [
      { icon: Target, text: 'Precision entries with 3 TP levels' },
      { icon: Shield, text: 'Aegis Filter validation on every signal' },
      { icon: BarChart3, text: 'Confidence score & R:R ratio' },
    ],
    visual: 'signals',
  },
  {
    key: 'autotrade',
    label: 'Auto-Trade',
    icon: Bot,
    tagline: 'Copy trades automatically',
    description: 'Connect your Exness account and let the EA execute signals while you sleep. Configurable lot sizing, max drawdown protection, and trade copying with full control.',
    features: [
      { icon: Zap, text: 'Sub-second trade copying' },
      { icon: Shield, text: 'Max drawdown protection' },
      { icon: BarChart3, text: 'Customizable risk per trade' },
    ],
    visual: 'autotrade',
  },
  {
    key: 'academy',
    label: 'Academy',
    icon: BookOpen,
    tagline: 'Discipline-first curriculum',
    description: 'Interactive drills, progression-gated courses, and live mentorship. Master risk management before reward. Built for $20–$200 accounts with real Nigerian trader constraints.',
    features: [
      { icon: Target, text: '7 interactive drill types' },
      { icon: Shield, text: '80% gate exams per phase' },
      { icon: BarChart3, text: 'Discipline scoring system' },
    ],
    visual: 'academy',
  },
]

function SignalsVisual() {
  return (
    <div className="space-y-3">
      {[
        { pair: 'XAUUSD', dir: 'BUY', confidence: 92, rr: '1:3.2', status: 'ACTIVE' },
        { pair: 'EURUSD', dir: 'SELL', confidence: 87, rr: '1:2.8', status: 'TP1 HIT' },
        { pair: 'GBPUSD', dir: 'BUY', confidence: 78, rr: '1:2.1', status: 'PENDING' },
      ].map((s, i) => (
        <div key={i} className="flex items-center justify-between rounded-xl border border-[#d4af37]/10 bg-[#07130d]/60 px-4 py-3 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-white font-mono">{s.pair}</span>
            <span className={cn(
              'rounded-md px-2 py-0.5 text-[10px] font-bold',
              s.dir === 'BUY' ? 'bg-[#18b76b]/15 text-[#3FE39C]' : 'bg-red-500/15 text-[#FF7A8A]',
            )}>{s.dir}</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-[#93A29B] font-mono">{s.confidence}%</span>
            <span className="text-[#D4AF37] font-mono">{s.rr}</span>
            <span className={cn(
              'rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wider',
              s.status === 'ACTIVE' && 'bg-[#18b76b]/15 text-[#3FE39C]',
              s.status === 'TP1 HIT' && 'bg-[#D4AF37]/15 text-[#F0D98C]',
              s.status === 'PENDING' && 'bg-white/5 text-[#93A29B]',
            )}>{s.status}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

function AutoTradeVisual() {
  return (
    <div className="rounded-xl border border-[#d4af37]/10 bg-[#07130d]/60 p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-mono text-[#93A29B] tracking-wider">EA STATUS</span>
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#18b76b] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#18b76b]" />
          </span>
          <span className="text-xs font-bold text-[#3FE39C]">RUNNING</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Today', value: '+$47.20', sub: '4 trades' },
          { label: 'Week', value: '+$186.50', sub: '18 trades' },
          { label: 'Win Rate', value: '82%', sub: '39/47' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg bg-[#12291f]/60 p-3 text-center">
            <div className="text-[10px] font-mono text-[#93A29B] tracking-wider">{stat.label}</div>
            <div className="mt-1 text-lg font-bold text-[#D4AF37]">{stat.value}</div>
            <div className="text-[10px] text-[#93A29B]">{stat.sub}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AcademyVisual() {
  return (
    <div className="space-y-3">
      {[
        { phase: 'Phase 1', title: 'Small-Account Survival', progress: 100, status: 'COMPLETE' },
        { phase: 'Phase 2', title: 'Risk Management Lab', progress: 65, status: 'IN PROGRESS' },
        { phase: 'Phase 3', title: 'Setup Recognition', progress: 0, status: 'LOCKED' },
      ].map((course, i) => (
        <div key={i} className="rounded-xl border border-[#d4af37]/10 bg-[#07130d]/60 px-4 py-3 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-[10px] font-mono text-[#D4AF37] tracking-wider">{course.phase}</span>
              <span className="ml-2 text-sm font-bold text-white">{course.title}</span>
            </div>
            <span className={cn(
              'rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wider',
              course.status === 'COMPLETE' && 'bg-[#18b76b]/15 text-[#3FE39C]',
              course.status === 'IN PROGRESS' && 'bg-[#D4AF37]/15 text-[#F0D98C]',
              course.status === 'LOCKED' && 'bg-white/5 text-[#93A29B]',
            )}>{course.status}</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#12291f] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${course.progress}%`,
                background: course.progress === 100
                  ? 'linear-gradient(90deg, #0A7746, #18B76B)'
                  : course.progress > 0
                    ? 'linear-gradient(90deg, #A07D22, #D4AF37)'
                    : 'transparent',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

const VISUALS: Record<string, React.ComponentType> = {
  signals: SignalsVisual,
  autotrade: AutoTradeVisual,
  academy: AcademyVisual,
}

export function FeatureShowcase() {
  const [activeTab, setActiveTab] = useState(0)
  const tab = TABS[activeTab]
  const Visual = VISUALS[tab.visual]

  return (
    <section className="px-6 py-24 md:py-32 relative">
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.04) 0%, transparent 50%)' }} aria-hidden="true" />

      <div className="mx-auto max-w-[1200px] relative">
        <div className="text-center mb-12 reveal-up">
          <span className="eyebrow">PLATFORM OVERVIEW</span>
          <h2 className="mt-2 text-3xl font-extrabold text-white md:text-4xl lg:text-5xl tracking-tight">Everything You Need at the Desk</h2>
        </div>

        {/* Tab bar */}
        <div className="flex justify-center mb-10 reveal-up">
          <div className="inline-flex rounded-xl border border-[#d4af37]/15 bg-[#0B1C15]/80 p-1.5 backdrop-blur-sm">
            {TABS.map((t, i) => {
              const Icon = t.icon
              return (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(i)}
                  className={cn(
                    'flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all',
                    i === activeTab
                      ? 'bg-[#d4af37]/15 text-[#F0D98C] shadow-[inset_0_0_12px_rgba(212,175,55,0.08)]'
                      : 'text-[#93A29B] hover:text-white hover:bg-white/[0.04]',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Content */}
        <div className="grid gap-10 lg:grid-cols-2 items-center">
          <div className="reveal-up">
            <span className="text-xs font-mono text-[#D4AF37] tracking-wider">{tab.tagline}</span>
            <h3 className="mt-3 text-2xl font-bold text-white md:text-3xl">{tab.label}</h3>
            <p className="mt-4 text-[#93A29B] leading-relaxed">{tab.description}</p>

            <ul className="mt-8 space-y-4">
              {tab.features.map((f) => {
                const Icon = f.icon
                return (
                  <li key={f.text} className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/20">
                      <Icon className="h-4 w-4 text-[#D4AF37]" />
                    </div>
                    <span className="text-sm text-[#CFD9D4]">{f.text}</span>
                  </li>
                )
              })}
            </ul>

            <div className="mt-8">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#D4AF37] group cursor-pointer">
                Learn more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>

          <div className="reveal-up" style={{ animationDelay: '150ms' }}>
            <div className="rounded-2xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm shadow-[0_16px_48px_rgba(0,0,0,0.3)]">
              <Visual />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
