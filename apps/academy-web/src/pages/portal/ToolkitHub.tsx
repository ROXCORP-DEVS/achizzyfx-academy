import { useState } from 'react'
import { Calculator, FileText, TrendingUp, Plus, ArrowUpRight, ArrowDownRight } from 'lucide-react'

const TABS = [
  { key: 'calculator', label: 'Risk Calculator', icon: Calculator },
  { key: 'journal', label: 'Trade Journal', icon: FileText },
  { key: 'replay', label: 'Candle Replay', icon: TrendingUp },
]

const JOURNAL_ENTRIES = [
  { id: '1', pair: 'XAU/USD', direction: 'BUY', risk: 1.0, rMultiple: 2.3, emotion: 'Calm', plan: true, date: '2026-12-19' },
  { id: '2', pair: 'EUR/USD', direction: 'SELL', risk: 0.5, rMultiple: -1.0, emotion: 'FOMO', plan: false, date: '2026-12-18' },
  { id: '3', pair: 'NAS100', direction: 'BUY', risk: 1.5, rMultiple: 3.1, emotion: 'Calm', plan: true, date: '2026-12-17' },
]

export function ToolkitHub() {
  const [activeTab, setActiveTab] = useState('calculator')
  const [balance, setBalance] = useState(100)
  const [slPips, setSlPips] = useState(20)
  const [riskPct, setRiskPct] = useState(2.0)

  const riskUsd = (balance * riskPct) / 100
  const pipValue = riskUsd / slPips
  const lotSize = pipValue / 10

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Toolkit Hub</h1>
        <p className="text-sm text-[#93A29B]">Risk calculator, trade journal, and candle replay drills</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-[#d4af37]/10 text-[#D4AF37] border border-[#d4af37]/25'
                  : 'text-[#93A29B] hover:bg-white/[0.04] hover:text-white border border-transparent'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Calculator */}
      {activeTab === 'calculator' && (
        <div className="rounded-2xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm space-y-6 animate-fade-in">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-[#D4AF37]" />
            <span className="text-sm font-bold text-white">Position Size Calculator</span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Account Balance ($)</label>
              <input type="number" min="1" step="1" value={balance} onChange={(e) => {
                const value = e.currentTarget.valueAsNumber
                if (Number.isFinite(value) && value > 0) setBalance(value)
              }} className="w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-4 py-3 text-sm text-white focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40" />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Stop Loss (Pips)</label>
              <input type="number" min="1" step="1" value={slPips} onChange={(e) => {
                const value = e.currentTarget.valueAsNumber
                if (Number.isFinite(value) && value > 0) setSlPips(value)
              }} className="w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-4 py-3 text-sm text-white focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40" />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Risk (%)</label>
              <input type="number" min="0.1" max="5" step="0.1" value={riskPct} onChange={(e) => {
                const value = e.currentTarget.valueAsNumber
                if (Number.isFinite(value) && value >= 0.1 && value <= 5) setRiskPct(value)
              }} className="w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-4 py-3 text-sm text-white focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40" />
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#93A29B]">
            Estimate assumes a USD account and a $10 pip value per standard lot. Pip values vary by instrument and broker; verify the contract details before trading.
          </p>

          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#07130D] p-4 text-center">
              <div className="text-xs text-[#93A29B] mb-1">Risk Amount</div>
              <div className="text-xl font-bold text-[#D4AF37]">${riskUsd.toFixed(2)}</div>
            </div>
            <div className="rounded-xl bg-[#07130D] p-4 text-center">
              <div className="text-xs text-[#93A29B] mb-1">Pip Value</div>
              <div className="text-xl font-bold text-[#18B76B]">${pipValue.toFixed(2)}</div>
            </div>
            <div className="rounded-xl bg-[#07130D] p-4 text-center">
              <div className="text-xs text-[#93A29B] mb-1">Lot Size</div>
              <div className="text-xl font-bold text-white">{lotSize.toFixed(2)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Journal */}
      {activeTab === 'journal' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">Recent Trades</span>
            <button className="flex items-center gap-1.5 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/25 px-3 py-1.5 text-xs font-bold text-[#D4AF37] hover:bg-[#d4af37]/20 transition-colors">
              <Plus className="h-3 w-3" /> Log Trade
            </button>
          </div>

          <div className="space-y-2">
            {JOURNAL_ENTRIES.map((entry) => (
              <div key={entry.id} className="flex items-center gap-4 rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-4 backdrop-blur-sm">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${entry.direction === 'BUY' ? 'bg-[#18B76B]/10' : 'bg-[#EF4444]/10'}`}>
                  {entry.direction === 'BUY' ? <ArrowUpRight className="h-4 w-4 text-[#18B76B]" /> : <ArrowDownRight className="h-4 w-4 text-[#EF4444]" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{entry.pair}</span>
                    <span className={`text-[10px] font-bold ${entry.direction === 'BUY' ? 'text-[#18B76B]' : 'text-[#EF4444]'}`}>{entry.direction}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-[#93A29B]">
                    <span>Risk: {entry.risk}%</span>
                    <span>R: {entry.rMultiple > 0 ? '+' : ''}{entry.rMultiple}</span>
                    <span className={entry.emotion === 'Calm' ? 'text-[#18B76B]' : 'text-[#EF4444]'}>{entry.emotion}</span>
                  </div>
                </div>
                <span className="text-xs text-[#93A29B]">{entry.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Replay */}
      {activeTab === 'replay' && (
        <div className="rounded-2xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm animate-fade-in">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-[#D4AF37]" />
            <span className="text-sm font-bold text-white">Candle Replay Drill</span>
          </div>
          <div className="flex h-64 items-center justify-center rounded-xl bg-[#07130D] border border-[#d4af37]/5">
            <div className="text-center">
              <TrendingUp className="h-10 w-10 text-[#d4af37]/30 mx-auto mb-3" />
              <p className="text-sm text-[#93A29B]">Candle replay drill loads OHLC data from course bundles</p>
              <p className="text-xs text-[#93A29B] mt-1">Complete Module 1 to unlock this drill</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
