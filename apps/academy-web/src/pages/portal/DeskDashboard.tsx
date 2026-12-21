import { NavLink } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import { BookOpen, Calculator, FileText, Radio, TrendingUp, ArrowRight, Flame, Award, Target, Shield } from 'lucide-react'

export function DeskDashboard() {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Welcome back, {user?.fullName?.split(' ')[0] || 'Trader'}</h1>
          <p className="text-sm text-[#93A29B]">Your discipline-first trading desk</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full bg-[#18b76b]/10 border border-[#18b76b]/25 px-3 py-1.5 text-[10px] font-mono font-semibold text-[#34d399] tracking-wider">
            <Flame className="h-3 w-3" /> 5-DAY STREAK
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Desk Rank" value="CHART_SCOUT" icon={Award} accent="gold" />
        <StatCard label="Discipline" value="94.5" icon={Shield} accent="emerald" suffix="/100" />
        <StatCard label="Total XP" value="350" icon={Target} accent="gold" />
        <StatCard label="Phase" value="2 / 4" icon={BookOpen} accent="blue" />
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Resume Learning */}
        <div className="md:col-span-2 rounded-2xl border border-[#18B76B]/20 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="rounded-full bg-[#d4af37]/15 px-3 py-1 text-[10px] font-bold text-[#D4AF37] tracking-wider">CONTINUE LEARNING</span>
            <span className="text-xs text-[#93A29B]">Module 1.1</span>
          </div>
          <h3 className="text-lg font-bold text-white">Why 0.10 Lots on Gold Kills a $50 Account</h3>
          <p className="mt-2 text-sm text-[#93A29B]">Learn exact 0.01 micro lot sizing before risking live capital on XAU/USD.</p>

          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-[#12291F] overflow-hidden">
              <div className="h-full w-[35%] rounded-full bg-gradient-to-r from-[#18B76B] to-[#3FE39C]" />
            </div>
            <span className="text-xs font-mono text-[#93A29B]">35%</span>
          </div>

          <NavLink
            to="/portal/lesson/1"
            className="mt-5 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]"
            style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
          >
            Resume Lesson <ArrowRight className="h-4 w-4" />
          </NavLink>
        </div>

        {/* Discipline Ring */}
        <div className="rounded-2xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm flex flex-col items-center justify-center">
          <div className="relative h-28 w-28">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(212,175,55,0.1)" strokeWidth="8" />
              <circle cx="50" cy="50" r="42" fill="none" stroke="#18B76B" strokeWidth="8" strokeDasharray={`${94.5 * 2.64} ${100 * 2.64}`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-[#18B76B]">94</span>
              <span className="text-[8px] font-mono text-[#93A29B] tracking-wider">DISCIPLINE</span>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#93A29B] text-center">Top 6% of all students</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <QuickAction icon={BookOpen} label="Curriculum" href="/portal/curriculum" />
        <QuickAction icon={Calculator} label="Risk Calc" href="/portal/toolkit" />
        <QuickAction icon={FileText} label="Journal" href="/portal/toolkit" />
        <QuickAction icon={Radio} label="Live Desk" href="/portal/live" />
      </div>
    </div>
  )
}

function StatCard({ label, value, icon: Icon, accent, suffix }: { label: string; value: string; icon: React.ComponentType<{ className?: string }>; accent: string; suffix?: string }) {
  const colors = {
    gold: { bg: 'bg-[#d4af37]/10', border: 'border-[#d4af37]/20', text: 'text-[#D4AF37]', icon: 'text-[#D4AF37]' },
    emerald: { bg: 'bg-[#18B76B]/10', border: 'border-[#18B76B]/20', text: 'text-[#18B76B]', icon: 'text-[#18B76B]' },
    blue: { bg: 'bg-[#3B82F6]/10', border: 'border-[#3B82F6]/20', text: 'text-[#3B82F6]', icon: 'text-[#3B82F6]' },
  }[accent] || { bg: 'bg-[#d4af37]/10', border: 'border-[#d4af37]/20', text: 'text-[#D4AF37]', icon: 'text-[#D4AF37]' }

  return (
    <div className={`rounded-xl border ${colors.border} ${colors.bg} p-4 backdrop-blur-sm`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`h-4 w-4 ${colors.icon}`} />
        <span className="text-[10px] font-mono text-[#93A29B] tracking-wider">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`text-xl font-extrabold ${colors.text}`}>{value}</span>
        {suffix && <span className="text-xs text-[#93A29B]">{suffix}</span>}
      </div>
    </div>
  )
}

function QuickAction({ icon: Icon, label, href }: { icon: React.ComponentType<{ className?: string }>; label: string; href: string }) {
  return (
    <NavLink
      to={href}
      className="group flex flex-col items-center gap-2 rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-4 backdrop-blur-sm transition-all hover:border-[#d4af37]/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
    >
      <Icon className="h-6 w-6 text-[#93A29B] group-hover:text-[#D4AF37] transition-colors" />
      <span className="text-xs font-medium text-[#CFD9D4] group-hover:text-white transition-colors">{label}</span>
    </NavLink>
  )
}
