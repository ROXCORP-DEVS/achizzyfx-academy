import { useState } from 'react'
import { ArrowRight, Shield } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const ACCOUNT_BALANCES = [20, 50, 100, 200]
const RISK_PERCENTAGES = [0.5, 1, 2]

const formatUsd = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)

export function RiskPreview() {
  const [balance, setBalance] = useState(100)
  const [riskPercent, setRiskPercent] = useState(1)
  const plannedRisk = (balance * riskPercent) / 100

  return (
    <section
      aria-labelledby="risk-preview-heading"
      className="border-y border-[#d4af37]/10 bg-[#07130D] px-6 py-14 md:py-16"
    >
      <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] lg:items-center lg:gap-12">
        <div>
          <h2 id="risk-preview-heading" className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
            Know your risk before you enter.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#CFD9D4]/80 md:text-base">
            Start with the amount you can afford to risk. Try a small-account example and see what your
            risk limit looks like in dollars.
          </p>
          <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-[#93A29B]">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
            A learning example, not financial advice. Position size and stop distance determine actual
            trade risk.
          </p>
        </div>

        <div className="rounded-2xl border border-[#d4af37]/20 bg-[rgba(11,28,21,0.85)] p-5 sm:p-7">
          <div className="grid gap-6 sm:grid-cols-2">
            <fieldset>
              <legend className="text-sm font-semibold text-white">Sample account balance</legend>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {ACCOUNT_BALANCES.map((amount) => {
                  const selected = balance === amount
                  return (
                    <button
                      key={amount}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setBalance(amount)}
                      className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D98C] ${
                        selected
                          ? 'border-[#d4af37]/60 bg-[#d4af37]/15 text-[#F0D98C]'
                          : 'border-white/10 text-[#CFD9D4] hover:border-[#d4af37]/35 hover:bg-white/[0.03]'
                      }`}
                    >
                      ${amount}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-white">Planned risk per trade</legend>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {RISK_PERCENTAGES.map((percent) => {
                  const selected = riskPercent === percent
                  return (
                    <button
                      key={percent}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setRiskPercent(percent)}
                      className={`min-h-11 rounded-lg border px-2 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D98C] ${
                        selected
                          ? 'border-[#d4af37]/60 bg-[#d4af37]/15 text-[#F0D98C]'
                          : 'border-white/10 text-[#CFD9D4] hover:border-[#d4af37]/35 hover:bg-white/[0.03]'
                      }`}
                    >
                      {percent}%
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>

          <div className="mt-6 flex flex-col gap-5 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div aria-live="polite" aria-atomic="true">
              <p className="text-xs font-semibold text-[#93A29B]">PLANNED RISK AMOUNT</p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#F0D98C] tabular-nums">
                {formatUsd(plannedRisk)}
              </p>
              <p className="mt-1 text-xs text-[#93A29B]">
                {riskPercent}% of a {formatUsd(balance)} sample balance
              </p>
            </div>

            <NavLink
              to="/portal/toolkit"
              className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F0D98C] via-[#D4AF37] to-[#A07D22] px-5 py-3 text-sm font-bold text-[#07130D] transition-shadow hover:shadow-[0_8px_24px_rgba(212,175,55,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D98C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1C15]"
            >
              Open the free risk calculator
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </NavLink>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#93A29B]">
            Illustration only. Fees and slippage can affect the final loss.
          </p>
        </div>
      </div>
    </section>
  )
}
