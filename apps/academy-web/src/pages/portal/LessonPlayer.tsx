import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronRight, CheckCircle2, BookOpen, Sliders, Zap, TrendingUp, ShieldAlert, HelpCircle, Video } from 'lucide-react'

const BLOCK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  micro_concept: BookOpen,
  slider_risk_lab: Sliders,
  setup_swipe: Zap,
  candle_replay: TrendingUp,
  news_shock: ShieldAlert,
  checkpoint_quiz: HelpCircle,
  micro_video: Video,
}

const LESSON_DATA = {
  id: '1',
  title: 'Why 0.10 Lots on Gold Kills a $50 Account',
  module: 'Module 1: Institutional Lot Sizing',
  blocks: [
    {
      type: 'micro_concept',
      data: {
        eyebrow: 'SMALL ACCOUNT SURVIVAL',
        headline: 'Why 0.10 Lots on Gold Kills a $50 Account',
        body: 'Spot Gold (XAU/USD) moves $10 per pip on 1.00 standard lot. Opening 0.10 lots exposes you to $1.00 per pip. A 30-pip market fluctuation wipes $30 (60% of a $50 account).',
        callout: 'Rule #1: On accounts under $100, strictly stick to 0.01 micro lots!',
      },
    },
    {
      type: 'slider_risk_lab',
      data: {
        account_balance: 50,
        pair: 'XAU/USD',
        stop_loss_pips: 30,
        max_safe_risk: 2.0,
        min_lot: 0.01,
        max_lot: 0.20,
        prompt: 'Adjust lot size slider to survive a 30-pip Gold SL within 2.0% ($1.00) risk limit.',
        blowup_msg: 'At 0.10 lots, a 30-pip wick wipes $30.00 (60% of your account)!',
      },
    },
    {
      type: 'checkpoint_quiz',
      data: {
        question: 'Your $100 account has a 5% ($5.00) daily drawdown limit. You incurred 2 consecutive losses of 2% ($2.00) each today. What is your disciplined next move?',
        options: [
          { id: 'a', text: 'Open a 3% ($3.00) recovery trade on Gold' },
          { id: 'b', text: 'Stop trading for the day to protect your 5% daily drawdown rule' },
          { id: 'c', text: 'Double your lot size on EUR/USD' },
        ],
        correct: 'b',
        explanation: 'Stopping for the day after 2 losses preserves your capital and prevents emotional revenge trading.',
      },
    },
  ],
}

export function LessonPlayer() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [currentBlock, setCurrentBlock] = useState(0)
  const [sliderValue, setSliderValue] = useState(0.01)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)

  const lesson = LESSON_DATA
  const block = lesson.blocks[currentBlock]
  const totalBlocks = lesson.blocks.length
  const progress = ((currentBlock + 1) / totalBlocks) * 100

  const lotSize = sliderValue
  const riskUsd = lotSize * 30 * 10
  const riskPercent = (riskUsd / 50) * 100
  const isSafe = riskPercent <= 2.0

  return (
    <div className="flex flex-col h-[calc(100vh-7.5rem)]">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <button onClick={() => navigate('/portal/curriculum')} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-mono text-[#D4AF37] tracking-wider">{lesson.module}</p>
          <h1 className="text-sm font-bold text-white truncate">{lesson.title}</h1>
        </div>
        <span className="text-xs font-mono text-[#93A29B]">{currentBlock + 1}/{totalBlocks}</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full bg-[#12291F] overflow-hidden mb-6">
        <div className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F0D98C] transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {/* Block Content */}
      <div className="flex-1 overflow-y-auto">
        {block.type === 'micro_concept' && (
          <div className="rounded-2xl border border-[#d4af37]/20 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm space-y-4 animate-fade-in">
            <span className="inline-block rounded-full bg-[#d4af37]/15 px-3 py-1 text-[10px] font-bold text-[#D4AF37] tracking-wider">
              {block.data.eyebrow}
            </span>
            <h2 className="text-xl font-bold text-white">{block.data.headline}</h2>
            <p className="text-sm text-[#CFD9D4] leading-relaxed">{block.data.body}</p>
            {block.data.callout && (
              <div className="rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/5 p-4">
                <p className="text-sm font-semibold text-[#D4AF37]">{block.data.callout}</p>
              </div>
            )}
          </div>
        )}

        {block.type === 'slider_risk_lab' && (
          <div className="rounded-2xl border border-[#d4af37]/20 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm space-y-5 animate-fade-in">
            <div className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-[#D4AF37]" />
              <span className="text-xs font-bold text-[#D4AF37] tracking-wider">INTERACTIVE RISK LAB</span>
            </div>
            <p className="text-sm text-[#CFD9D4]">{block.data.prompt}</p>

            <div className="rounded-xl bg-[#07130D] p-4 space-y-4">
              <div className="flex justify-between text-xs">
                <span className="text-[#93A29B]">Balance: ${block.data.account_balance}</span>
                <span className={`font-bold ${isSafe ? 'text-[#18B76B]' : 'text-[#EF4444]'}`}>
                  Risk: {riskPercent.toFixed(1)}% (${riskUsd.toFixed(2)})
                </span>
              </div>

              <div>
                <label className="text-xs text-[#93A29B] mb-2 block">Lot Size: {lotSize.toFixed(2)}</label>
                <input
                  type="range"
                  min={block.data.min_lot}
                  max={block.data.max_lot}
                  step={0.01}
                  value={sliderValue}
                  onChange={(e) => setSliderValue(parseFloat(e.target.value))}
                  className="w-full accent-[#D4AF37]"
                />
                <div className="flex justify-between text-[10px] text-[#93A29B] mt-1">
                  <span>{block.data.min_lot}</span>
                  <span>{block.data.max_lot}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-[#12291F] p-2">
                  <div className="text-xs text-[#93A29B]">SL Pips</div>
                  <div className="text-sm font-bold text-white">{block.data.stop_loss_pips}</div>
                </div>
                <div className="rounded-lg bg-[#12291F] p-2">
                  <div className="text-xs text-[#93A29B]">Pair</div>
                  <div className="text-sm font-bold text-white">{block.data.pair}</div>
                </div>
                <div className="rounded-lg bg-[#12291F] p-2">
                  <div className="text-xs text-[#93A29B]">Status</div>
                  <div className={`text-sm font-bold ${isSafe ? 'text-[#18B76B]' : 'text-[#EF4444]'}`}>{isSafe ? 'SAFE' : 'DANGER'}</div>
                </div>
              </div>
            </div>

            {!isSafe && (
              <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-4 animate-fade-in">
                <p className="text-xs font-semibold text-[#EF4444]">{block.data.blowup_msg}</p>
              </div>
            )}
          </div>
        )}

        {block.type === 'checkpoint_quiz' && (
          <div className="rounded-2xl border border-[#d4af37]/20 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm space-y-5 animate-fade-in">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#D4AF37]" />
              <span className="text-xs font-bold text-[#D4AF37] tracking-wider">CHECKPOINT QUIZ</span>
            </div>
            <p className="text-sm text-[#CFD9D4] leading-relaxed">{block.data.question}</p>

            <div className="space-y-2">
              {(block.data.options ?? []).map((opt: { id: string; text: string }) => {
                const isSelected = selectedAnswer === opt.id
                const isCorrect = showResult && opt.id === block.data.correct
                const isWrong = showResult && isSelected && opt.id !== block.data.correct
                return (
                  <button
                    key={opt.id}
                    onClick={() => { if (!showResult) setSelectedAnswer(opt.id) }}
                    className={`w-full rounded-xl border p-4 text-left text-sm transition-all ${
                      isCorrect ? 'border-[#18B76B]/50 bg-[#18B76B]/10 text-[#18B76B]' :
                      isWrong ? 'border-[#EF4444]/50 bg-[#EF4444]/10 text-[#EF4444]' :
                      isSelected ? 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]' :
                      'border-[#d4af37]/10 bg-[#07130D] text-[#CFD9D4] hover:border-[#d4af37]/25'
                    }`}
                  >
                    <span className="font-medium">{opt.text}</span>
                  </button>
                )
              })}
            </div>

            {!showResult && selectedAnswer && (
              <button
                onClick={() => setShowResult(true)}
                className="w-full rounded-full py-3 text-sm font-bold transition-all hover:-translate-y-0.5"
                style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
              >
                Submit Answer
              </button>
            )}

            {showResult && (
              <div className={`rounded-xl border p-4 animate-fade-in ${
                selectedAnswer === block.data.correct ? 'border-[#18B76B]/30 bg-[#18B76B]/10' : 'border-[#EF4444]/30 bg-[#EF4444]/10'
              }`}>
                <p className={`text-xs font-semibold mb-1 ${selectedAnswer === block.data.correct ? 'text-[#18B76B]' : 'text-[#EF4444]'}`}>
                  {selectedAnswer === block.data.correct ? 'Correct!' : 'Incorrect'}
                </p>
                <p className="text-xs text-[#93A29B]">{block.data.explanation}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#d4af37]/10">
        <button
          onClick={() => setCurrentBlock(Math.max(0, currentBlock - 1))}
          disabled={currentBlock === 0}
          className="flex items-center gap-2 rounded-lg border border-[#d4af37]/20 px-4 py-2 text-sm text-[#CFD9D4] disabled:opacity-30 hover:bg-white/[0.04] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Previous
        </button>

        <div className="flex gap-1.5">
          {lesson.blocks.map((_, i) => (
            <div key={i} className={`h-2 w-2 rounded-full transition-colors ${i === currentBlock ? 'bg-[#D4AF37]' : i < currentBlock ? 'bg-[#18B76B]' : 'bg-[#12291F]'}`} />
          ))}
        </div>

        {currentBlock < totalBlocks - 1 ? (
          <button
            onClick={() => setCurrentBlock(currentBlock + 1)}
            className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition-all hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={() => navigate('/portal/curriculum')}
            className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition-all hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
          >
            Complete <CheckCircle2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}
