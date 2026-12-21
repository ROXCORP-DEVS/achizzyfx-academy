import { useState } from 'react'
import { Radio, MessageSquare, ThumbsUp, Send, Clock, TrendingUp, Users } from 'lucide-react'

const POSTS = [
  { id: '1', author: 'Ibrahim M.', badge: 'IB Pro', pair: 'XAU/USD', bias: 'Bullish', tf: 'H4 / M15', risk: 1.0, notes: 'London session sweep of Asian low. M15 bullish engulfing at demand zone. SL below sweep wick.', upvotes: 12, time: '2h ago', channel: '#xauusd-analysis' },
  { id: '2', author: 'Amina K.', badge: 'Elite', pair: 'EUR/USD', bias: 'Bearish', tf: 'H4 / M15', risk: 0.5, notes: 'NFP bearish setup. H4 lower high forming. Waiting for M15 break of structure.', upvotes: 8, time: '4h ago', channel: '#eurusd-setup' },
  { id: '3', author: 'Achizzy (Mentor)', badge: 'Mentor', pair: 'NAS100', bias: 'Bullish', tf: 'H1 / M5', risk: 1.5, notes: 'NY session continuation. Key support held at previous day high. Target: session high retest.', upvotes: 24, time: '6h ago', channel: '#nas100-live' },
]

const SESSIONS = [
  { title: 'Weekly Gold Outlook', host: 'Achizzy', time: 'Today 4:00 PM WAT', live: true },
  { title: 'NY Session Live Execution', host: 'Achizzy', time: 'Tomorrow 2:30 PM WAT', live: false },
  { title: 'Psychology Workshop', host: 'Guest Mentor', time: 'Fri 5:00 PM WAT', live: false },
]

export function LiveDesk() {
  const [activeChannel, setActiveChannel] = useState('#xauusd-analysis')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Desk</h1>
          <p className="text-sm text-[#93A29B]">Community trade analysis, live sessions, and announcements</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-[#18b76b]/10 border border-[#18b76b]/25 px-3 py-1.5 text-[10px] font-mono font-semibold text-[#34d399] tracking-wider">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34d399] opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#18b76b]" />
          </span>
          LIVE
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Feed */}
        <div className="lg:col-span-2 space-y-4">
          {/* Channel tabs */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {['#xauusd-analysis', '#eurusd-setup', '#nas100-live', '#general'].map((ch) => (
              <button
                key={ch}
                onClick={() => setActiveChannel(ch)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeChannel === ch ? 'bg-[#d4af37]/10 text-[#D4AF37] border border-[#d4af37]/25' : 'text-[#93A29B] hover:text-white border border-transparent'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>

          {/* Posts */}
          <div className="space-y-3">
            {POSTS.filter(p => p.channel === activeChannel || activeChannel === '#general').concat(
              activeChannel === '#general' ? [] : POSTS.filter(p => p.channel !== activeChannel).slice(0, 1)
            ).map((post) => (
              <div key={post.id} className="rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#12291F] text-xs font-bold text-[#D4AF37]">
                    {post.author.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white">{post.author}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        post.badge === 'Mentor' ? 'bg-[#D4AF37]/15 text-[#D4AF37]' : 'bg-[#18B76B]/15 text-[#18B76B]'
                      }`}>{post.badge}</span>
                    </div>
                    <span className="text-[10px] text-[#93A29B]">{post.time}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-bold text-white">{post.pair}</span>
                  <span className={`text-[10px] font-bold ${post.bias === 'Bullish' ? 'text-[#18B76B]' : 'text-[#EF4444]'}`}>{post.bias}</span>
                  <span className="text-[10px] text-[#93A29B]">{post.tf}</span>
                  <span className="text-[10px] text-[#93A29B]">Risk: {post.risk}%</span>
                </div>

                <p className="text-sm text-[#CFD9D4] leading-relaxed">{post.notes}</p>

                <div className="mt-3 flex items-center gap-4">
                  <button className="flex items-center gap-1.5 text-xs text-[#93A29B] hover:text-[#D4AF37] transition-colors">
                    <ThumbsUp className="h-3.5 w-3.5" /> {post.upvotes}
                  </button>
                  <button className="flex items-center gap-1.5 text-xs text-[#93A29B] hover:text-[#D4AF37] transition-colors">
                    <MessageSquare className="h-3.5 w-3.5" /> Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar: Sessions */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-4">
              <Radio className="h-4 w-4 text-[#D4AF37]" />
              <span className="text-sm font-bold text-white">Upcoming Sessions</span>
            </div>
            <div className="space-y-3">
              {SESSIONS.map((s) => (
                <div key={s.title} className="rounded-lg bg-[#07130D] p-3">
                  <div className="flex items-center gap-2 mb-1">
                    {s.live && <span className="h-2 w-2 rounded-full bg-[#EF4444] animate-pulse" />}
                    <span className="text-xs font-bold text-white">{s.title}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-[#93A29B]">
                    <Users className="h-3 w-3" /> {s.host}
                    <Clock className="h-3 w-3 ml-1" /> {s.time}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Announcements */}
          <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-4">
              <Send className="h-4 w-4 text-[#D4AF37]" />
              <span className="text-sm font-bold text-white">Announcements</span>
            </div>
            <div className="space-y-3">
              <div className="rounded-lg border border-[#D4AF37]/20 bg-[#D4AF37]/5 p-3">
                <p className="text-xs text-[#CFD9D4]">Checkpoint 1 Boss Challenge is now live! Pass with 80%+ to earn RISK_GUARD rank.</p>
                <span className="text-[10px] text-[#93A29B] mt-1 block">2 days ago</span>
              </div>
              <div className="rounded-lg border border-[#d4af37]/10 bg-[#07130D] p-3">
                <p className="text-xs text-[#CFD9D4]">New lesson added: "Aegis Multi-Timeframe Gold Walkthrough" in Module 2.</p>
                <span className="text-[10px] text-[#93A29B] mt-1 block">5 days ago</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
