import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { BookOpen, Plus, Loader2, TrendingUp, TrendingDown, X } from 'lucide-react'
import { GlassCard } from '@/components/shared/GlassCard'

type JournalEntry = {
  id: number
  pair: string
  direction: string
  entry_price: string
  exit_price: string | null
  lot_size: string
  pnl: string | null
  notes: string | null
  tags: string[]
  emotional_state: string | null
  created_at: string
}

export function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    pair: 'XAUUSD',
    direction: 'BUY',
    entry_price: '',
    exit_price: '',
    lot_size: '0.01',
    pnl: '',
    notes: '',
    emotional_state: 'calm',
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { loadEntries() }, [])

  async function loadEntries() {
    try {
      const data = await api.get<{ entries: JournalEntry[] }>('/journal')
      setEntries(data.entries || [])
    } catch (err) {
      console.error('Failed to load journal:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/journal', {
        pair: form.pair,
        direction: form.direction,
        entry_price: form.entry_price,
        exit_price: form.exit_price || null,
        lot_size: form.lot_size,
        pnl: form.pnl || null,
        notes: form.notes || null,
        emotional_state: form.emotional_state,
      })
      setShowForm(false)
      setForm({ pair: 'XAUUSD', direction: 'BUY', entry_price: '', exit_price: '', lot_size: '0.01', pnl: '', notes: '', emotional_state: 'calm' })
      await loadEntries()
    } catch (err) {
      console.error('Failed to save entry:', err)
    } finally {
      setSubmitting(false)
    }
  }

  const totalPnl = entries.reduce((sum, e) => sum + (parseFloat(e.pnl || '0') || 0), 0)
  const winCount = entries.filter(e => parseFloat(e.pnl || '0') > 0).length
  const lossCount = entries.filter(e => parseFloat(e.pnl || '0') < 0).length

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Trading Journal</h1>
          <p className="text-base text-[var(--text-secondary)] mt-1.5 leading-relaxed hidden sm:block">Track your trades, P&L, and emotional discipline.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition-all active:scale-[0.97] hover:-translate-y-0.5 min-h-[40px]"
          style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
        >
          {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{showForm ? 'Cancel' : 'New Entry'}</span>
          <span className="sm:hidden">{showForm ? 'Cancel' : 'Add'}</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2.5 md:gap-4">
        <GlassCard className="text-center">
          <p className="text-[10px] md:text-xs font-mono text-[var(--text-tertiary)] tracking-wider uppercase">Total P&L</p>
          <p className={`text-lg md:text-xl font-bold font-mono ${totalPnl >= 0 ? 'text-[#18b76b]' : 'text-[#DC2626]'}`}>
            {totalPnl >= 0 ? '+' : ''}{totalPnl.toFixed(2)}
          </p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-[10px] md:text-xs font-mono text-[var(--text-tertiary)] tracking-wider uppercase">Wins</p>
          <p className="text-lg md:text-xl font-bold text-[#18b76b]">{winCount}</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-[10px] md:text-xs font-mono text-[var(--text-tertiary)] tracking-wider uppercase">Losses</p>
          <p className="text-lg md:text-xl font-bold text-[#DC2626]">{lossCount}</p>
        </GlassCard>
      </div>

      {/* New Entry Form */}
      {showForm && (
        <GlassCard>
          <form onSubmit={handleSubmit} className="space-y-3.5 md:space-y-4">
            <div className="grid grid-cols-2 gap-2.5 md:gap-3">
              <div>
                <label className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase mb-1 block">Pair</label>
                <select value={form.pair} onChange={e => setForm({...form, pair: e.target.value})} className="w-full rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2.5 text-sm text-white min-h-[44px] focus:border-[var(--border-strong)] focus:outline-none">
                  <option>XAUUSD</option><option>BTCUSD</option><option>XAGUSD</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase mb-1 block">Direction</label>
                <select value={form.direction} onChange={e => setForm({...form, direction: e.target.value})} className="w-full rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2.5 text-sm text-white min-h-[44px] focus:border-[var(--border-strong)] focus:outline-none">
                  <option>BUY</option><option>SELL</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase mb-1 block">Entry Price</label>
                <input type="text" value={form.entry_price} onChange={e => setForm({...form, entry_price: e.target.value})} placeholder="2640.50" className="w-full rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2.5 text-sm text-white placeholder:text-[var(--text-disabled)] min-h-[44px] focus:border-[var(--border-strong)] focus:outline-none" required />
              </div>
              <div>
                <label className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase mb-1 block">Exit Price</label>
                <input type="text" value={form.exit_price} onChange={e => setForm({...form, exit_price: e.target.value})} placeholder="Optional" className="w-full rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2.5 text-sm text-white placeholder:text-[var(--text-disabled)] min-h-[44px] focus:border-[var(--border-strong)] focus:outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 md:gap-3">
              <div>
                <label className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase mb-1 block">Lot Size</label>
                <input type="text" value={form.lot_size} onChange={e => setForm({...form, lot_size: e.target.value})} className="w-full rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2.5 text-sm text-white min-h-[44px] focus:border-[var(--border-strong)] focus:outline-none" />
              </div>
              <div>
                <label className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase mb-1 block">P&L ($)</label>
                <input type="text" value={form.pnl} onChange={e => setForm({...form, pnl: e.target.value})} placeholder="+12.50" className="w-full rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2.5 text-sm text-white placeholder:text-[var(--text-disabled)] min-h-[44px] focus:border-[var(--border-strong)] focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase mb-1 block">Emotional State</label>
              <select value={form.emotional_state} onChange={e => setForm({...form, emotional_state: e.target.value})} className="w-full rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2.5 text-sm text-white min-h-[44px] focus:border-[var(--border-strong)] focus:outline-none">
                <option value="calm">Calm</option><option value="confident">Confident</option>
                <option value="anxious">Anxious</option><option value="fomo">FOMO</option>
                <option value="revenge">Revenge</option><option value="disciplined">Disciplined</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase mb-1 block">Notes</label>
              <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2} placeholder="What did you learn from this trade?" className="w-full rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2.5 text-sm text-white placeholder:text-[var(--text-disabled)] resize-none focus:border-[var(--border-strong)] focus:outline-none" />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full py-3 text-sm font-bold transition-all active:scale-[0.97] hover:-translate-y-0.5 disabled:opacity-50 min-h-[48px]"
              style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin inline" /> : 'Save Entry'}
            </button>
          </form>
        </GlassCard>
      )}

      {/* Entries List */}
      <GlassCard className="overflow-hidden" padding="none">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-[#d4af37]" />
          </div>
        ) : entries.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <BookOpen className="h-10 w-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-[var(--text-tertiary)]">No journal entries yet.</p>
            <p className="text-xs text-slate-600 mt-1">Log your first trade to start tracking your discipline.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {entries.map((entry) => (
              <div key={entry.id} className="flex items-center gap-3 px-4 py-3.5">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg shrink-0 ${
                  entry.direction === 'BUY' ? 'bg-[#18b76b]/20 text-[#18b76b]' : 'bg-[#DC2626]/20 text-[#DC2626]'
                }`}>
                  {entry.direction === 'BUY' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{entry.pair} · {entry.direction}</p>
                  <p className="text-xs text-[var(--text-tertiary)] truncate">
                    {entry.emotional_state && <span className="capitalize">{entry.emotional_state}</span>}
                    {entry.emotional_state && entry.notes && ' · '}
                    {entry.notes && <span>{entry.notes}</span>}
                  </p>
                </div>
                <div className="text-right shrink-0 ml-2">
                  {entry.pnl && (
                    <p className={`text-sm font-mono font-semibold ${parseFloat(entry.pnl) >= 0 ? 'text-[#18b76b]' : 'text-[#DC2626]'}`}>
                      {parseFloat(entry.pnl) >= 0 ? '+' : ''}{entry.pnl}
                    </p>
                  )}
                  <p className="text-[10px] text-[var(--text-tertiary)]">{new Date(entry.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  )
}
