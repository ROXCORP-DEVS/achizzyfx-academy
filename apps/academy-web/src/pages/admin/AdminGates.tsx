import { Shield, CheckCircle2, XCircle, Clock, Eye } from 'lucide-react'

const GATE_SUBMISSIONS = [
  { id: '1', student: 'Amina Kabir', phase: 2, pair: 'XAU/USD', timeframe: 'H4 → M15', bias: 'Bullish', invalidation: 'Below M15 swing low at 2637.0', status: 'pending', submitted: '2h ago', demoRef: 'EX-D-12345' },
  { id: '2', student: 'Chidi Okafor', phase: 1, pair: 'EUR/USD', timeframe: 'H4 → M15', bias: 'Bearish', invalidation: 'Above H4 resistance at 1.0850', status: 'pending', submitted: '5h ago', demoRef: 'EX-D-67890' },
  { id: '3', student: 'Ibrahim Musa', phase: 1, pair: 'XAU/USD', timeframe: 'H1 → M5', bias: 'Bullish', invalidation: 'Below session low at 2640.0', status: 'approved', submitted: '1d ago', demoRef: 'EX-D-11111' },
  { id: '4', student: 'Fatima Bello', phase: 1, pair: 'NAS100', timeframe: 'H4 → M15', bias: 'Bearish', invalidation: 'Above previous day high', status: 'revision', submitted: '2d ago', demoRef: 'EX-D-22222', feedback: 'Invalidation too tight. Consider the M15 swing high instead.' },
]

export function AdminGates() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Gate Review</h1>
        <p className="text-sm text-[#93A29B]">Review and grade student phase gate submissions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#D4AF37]/15 bg-[rgba(11,28,21,0.85)] p-4 backdrop-blur-sm flex items-center gap-3">
          <Clock className="h-5 w-5 text-[#D4AF37]" />
          <div>
            <div className="text-xl font-bold text-white">2</div>
            <div className="text-[10px] text-[#93A29B]">Pending Review</div>
          </div>
        </div>
        <div className="rounded-xl border border-[#18B76B]/15 bg-[rgba(11,28,21,0.85)] p-4 backdrop-blur-sm flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 text-[#18B76B]" />
          <div>
            <div className="text-xl font-bold text-white">1</div>
            <div className="text-[10px] text-[#93A29B]">Approved</div>
          </div>
        </div>
        <div className="rounded-xl border border-[#EF4444]/15 bg-[rgba(11,28,21,0.85)] p-4 backdrop-blur-sm flex items-center gap-3">
          <XCircle className="h-5 w-5 text-[#EF4444]" />
          <div>
            <div className="text-xl font-bold text-white">1</div>
            <div className="text-[10px] text-[#93A29B]">Revision Requested</div>
          </div>
        </div>
      </div>

      {/* Submissions */}
      <div className="space-y-3">
        {GATE_SUBMISSIONS.map((sub) => (
          <div key={sub.id} className={`rounded-xl border backdrop-blur-sm p-5 ${
            sub.status === 'pending' ? 'border-[#D4AF37]/20 bg-[rgba(11,28,21,0.85)]' :
            sub.status === 'approved' ? 'border-[#18B76B]/15 bg-[rgba(11,28,21,0.6)]' :
            'border-[#EF4444]/15 bg-[rgba(11,28,21,0.6)]'
          }`}>
            <div className="flex items-start gap-4">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                sub.status === 'pending' ? 'bg-[#D4AF37]/10 border border-[#D4AF37]/20' :
                sub.status === 'approved' ? 'bg-[#18B76B]/10 border border-[#18B76B]/20' :
                'bg-[#EF4444]/10 border border-[#EF4444]/20'
              }`}>
                <Shield className={`h-5 w-5 ${
                  sub.status === 'pending' ? 'text-[#D4AF37]' :
                  sub.status === 'approved' ? 'text-[#18B76B]' : 'text-[#EF4444]'
                }`} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-white">{sub.student}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                    sub.status === 'pending' ? 'bg-[#D4AF37]/15 text-[#D4AF37]' :
                    sub.status === 'approved' ? 'bg-[#18B76B]/15 text-[#18B76B]' :
                    'bg-[#EF4444]/15 text-[#EF4444]'
                  }`}>{sub.status.toUpperCase()}</span>
                </div>

                <div className="flex items-center gap-3 text-[10px] text-[#93A29B] mb-3">
                  <span>Phase {sub.phase}</span>
                  <span>{sub.pair}</span>
                  <span>{sub.timeframe}</span>
                  <span>{sub.submitted}</span>
                  <span>Demo: {sub.demoRef}</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                  <div className="rounded-lg bg-[#07130D] p-2">
                    <span className="text-[10px] text-[#93A29B] block">Bias</span>
                    <span className={`font-bold ${sub.bias === 'Bullish' ? 'text-[#18B76B]' : 'text-[#EF4444]'}`}>{sub.bias}</span>
                  </div>
                  <div className="rounded-lg bg-[#07130D] p-2">
                    <span className="text-[10px] text-[#93A29B] block">Invalidation</span>
                    <span className="text-[#CFD9D4] text-[11px]">{sub.invalidation}</span>
                  </div>
                </div>

                {sub.feedback && (
                  <div className="rounded-lg border border-[#EF4444]/20 bg-[#EF4444]/5 p-2 mb-3">
                    <span className="text-[10px] font-bold text-[#EF4444] block mb-0.5">Mentor Feedback</span>
                    <span className="text-xs text-[#93A29B]">{sub.feedback}</span>
                  </div>
                )}

                {sub.status === 'pending' && (
                  <div className="flex gap-2">
                    <button className="flex items-center gap-1.5 rounded-lg bg-[#18B76B]/10 border border-[#18B76B]/25 px-3 py-1.5 text-[10px] font-bold text-[#18B76B] hover:bg-[#18B76B]/20 transition-colors">
                      <CheckCircle2 className="h-3 w-3" /> Approve
                    </button>
                    <button className="flex items-center gap-1.5 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/25 px-3 py-1.5 text-[10px] font-bold text-[#EF4444] hover:bg-[#EF4444]/20 transition-colors">
                      <XCircle className="h-3 w-3" /> Request Revision
                    </button>
                    <button className="flex items-center gap-1.5 rounded-lg border border-[#d4af37]/20 px-3 py-1.5 text-[10px] font-medium text-[#93A29B] hover:bg-white/[0.04] transition-colors">
                      <Eye className="h-3 w-3" /> View Chart
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
