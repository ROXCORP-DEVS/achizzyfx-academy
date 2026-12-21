import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { Check, Loader2, ExternalLink, Shield, ArrowRight } from 'lucide-react'
import { GlassCard } from '@/components/shared/GlassCard'

type Plan = {
  code: string
  name: string
  price_usd: number
  price_ngn: number
  features: string[]
  popular?: boolean
}

type BillingOverview = {
  subscription: {
    id: number
    plan_code: string
    status: string
    currency: string
    amount: string
    current_period_end: string
    cancel_at_period_end: boolean
  } | null
  payments: Array<{
    id: number
    plan_code: string
    amount: string
    currency: string
    status: string
    created_at: string
  }>
}

export function BillingPage() {
  const { user } = useAuth()
  const [billing, setBilling] = useState<BillingOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [currency, setCurrency] = useState<'USD' | 'NGN'>('USD')
  const [checkingOut, setCheckingOut] = useState('')

  useEffect(() => {
    loadBilling()
  }, [])

  async function loadBilling() {
    try {
      const data = await api.get<BillingOverview>('/billing')
      setBilling(data)
    } catch (err) {
      console.error('Failed to load billing:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleCheckout(planCode: string) {
    setCheckingOut(planCode)
    try {
      const res = await api.post<{ checkout_url: string }>('/billing/checkout', {
        plan_code: planCode,
        currency,
      })
      if (res.checkout_url) {
        window.location.href = res.checkout_url
      }
    } catch (err) {
      console.error('Checkout failed:', err)
      setCheckingOut('')
    }
  }

  async function handleCancelSubscription() {
    if (!confirm('Are you sure? Your subscription will remain active until the end of the billing period.')) return
    try {
      await api.post('/billing/subscription/cancel')
      await loadBilling()
    } catch (err) {
      console.error('Failed to cancel:', err)
    }
  }

  const plans: Plan[] = [
    {
      code: 'autotrade_monthly',
      name: 'Auto-Trade MT5 Pro',
      price_usd: 50,
      price_ngn: 75000,
      features: [
        'Personalized MT5 Expert Advisor',
        'Automated signal execution',
        'Personal feed key + token',
        'Priority signal delivery',
        'Cancel anytime',
      ],
      popular: true,
    },
    {
      code: 'academy_monthly',
      name: 'Academy Access',
      price_usd: 30,
      price_ngn: 45000,
      features: [
        'Full course library access',
        'Interactive drills & checkpoints',
        'Progress tracking & XP',
        'Desk rank progression',
        'Monthly mentorship calls',
      ],
    },
  ]

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Billing & Plans</h1>
        <p className="text-base text-[var(--text-secondary)] mt-1.5 leading-relaxed">Manage your subscription and payment history.</p>
      </div>

      {/* Current Subscription */}
      {billing?.subscription && (
        <div className="relative overflow-hidden rounded-xl border border-[#18b76b]/30 bg-gradient-to-r from-[#18b76b]/10 via-[#18b76b]/5 to-transparent p-4 md:p-5">
          <div className="flex items-start md:items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Check className="h-4 w-4 text-[#18b76b] shrink-0" />
                <span className="text-sm font-semibold text-[#18b76b]">Active Subscription</span>
              </div>
              <p className="text-lg font-bold text-white truncate">{billing.subscription.plan_code.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {billing.subscription.currency} {billing.subscription.amount} · Renews {new Date(billing.subscription.current_period_end).toLocaleDateString()}
              </p>
              {billing.subscription.cancel_at_period_end && (
                <p className="text-xs text-[#DC2626] mt-1">Cancels at end of period</p>
              )}
            </div>
            {!billing.subscription.cancel_at_period_end && (
              <button
                onClick={handleCancelSubscription}
                className="rounded-lg border border-[#DC2626]/30 px-3 py-2 text-xs text-[#DC2626] hover:bg-[#DC2626]/10 active:bg-[#DC2626]/20 transition-colors shrink-0 min-h-[40px]"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {/* Free Route */}
      <GlassCard>
        <div className="flex items-start gap-3 md:gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#18b76b]/20 border border-[#18b76b]/30 shrink-0">
            <Shield className="h-5 w-5 text-[#18b76b]" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-white mb-1">Free via Exness IB</h3>
            <p className="text-xs text-[var(--text-secondary)] mb-3 leading-relaxed">
              Open a funded Exness account (min ${(user as any)?.entitlements?.ib_verified ? 'funded' : '100'}) under our partner link and get unlimited free AI signals — no subscription needed.
            </p>
            <a
              href="https://exnessonelink.com/boarding/sign-up/a/f019xfl73p"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#18b76b] hover:text-[#34d399] active:text-[#18b76b] transition-colors"
            >
              Open Exness Account <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </GlassCard>

      {/* Currency Toggle */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-white tracking-tight">Subscription Plans</h2>
        <div className="flex items-center rounded-lg border border-[var(--border-default)] overflow-hidden shrink-0">
          <button
            onClick={() => setCurrency('USD')}
            className={`px-3 py-2 text-xs font-medium transition-colors min-h-[40px] ${currency === 'USD' ? 'bg-[#d4af37]/15 text-[#d4af37]' : 'text-[var(--text-tertiary)] hover:text-white'}`}
          >
            USD
          </button>
          <button
            onClick={() => setCurrency('NGN')}
            className={`px-3 py-2 text-xs font-medium transition-colors min-h-[40px] ${currency === 'NGN' ? 'bg-[#d4af37]/15 text-[#d4af37]' : 'text-[var(--text-tertiary)] hover:text-white'}`}
          >
            NGN
          </button>
        </div>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        {plans.map((plan) => (
          <GlassCard
            key={plan.code}
            className={`relative transition-all ${plan.popular ? 'border-[var(--border-strong)] !bg-gradient-to-b from-[#d4af37]/10 to-[var(--surface-1)]' : ''}`}
          >
            {plan.popular && (
              <div className="absolute -top-2.5 left-4 rounded-full bg-[#d4af37] px-2.5 py-0.5 text-[10px] font-bold text-[#07130D]">
                POPULAR
              </div>
            )}
            <h3 className="text-base font-bold text-white mb-1 tracking-tight">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mb-4">
              <span className="text-2xl font-bold text-[#d4af37]">
                {currency === 'USD' ? `$${plan.price_usd}` : `₦${plan.price_ngn.toLocaleString()}`}
              </span>
              <span className="text-xs text-[var(--text-tertiary)]">/month</span>
            </div>
            <ul className="space-y-2 mb-5">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <Check className="h-3.5 w-3.5 text-[#18b76b] shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleCheckout(plan.code)}
              disabled={checkingOut === plan.code}
              className={`w-full rounded-full py-3 text-sm font-bold transition-all active:scale-[0.97] hover:-translate-y-0.5 disabled:opacity-50 disabled:translate-y-0 min-h-[48px] ${
                plan.popular
                  ? 'hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]'
                  : 'border border-[var(--border-strong)] text-[#d4af37] hover:bg-[#d4af37]/10'
              }`}
              style={plan.popular ? { background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' } : {}}
            >
              {checkingOut === plan.code ? (
                <Loader2 className="h-4 w-4 animate-spin inline" />
              ) : billing?.subscription?.plan_code === plan.code ? (
                'Current Plan'
              ) : (
                <>Subscribe <ArrowRight className="h-4 w-4 inline" /></>
              )}
            </button>
          </GlassCard>
        ))}
      </div>

      {/* Payment History */}
      {billing?.payments && billing.payments.length > 0 && (
        <GlassCard className="overflow-hidden" padding="none">
          <div className="border-b border-[var(--border-subtle)] px-4 md:px-5 py-3.5">
            <h2 className="text-sm font-bold text-white tracking-tight">Payment History</h2>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {billing.payments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between px-4 md:px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-white truncate">{payment.plan_code.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</p>
                  <p className="text-xs text-[var(--text-tertiary)]">{new Date(payment.created_at).toLocaleDateString()}</p>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <p className="text-sm font-mono text-white">{payment.currency} {payment.amount}</p>
                  <p className={`text-[10px] font-medium ${payment.status === 'completed' ? 'text-[#18b76b]' : 'text-[var(--text-tertiary)]'}`}>
                    {payment.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  )
}
