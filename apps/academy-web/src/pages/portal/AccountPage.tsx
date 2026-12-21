import { useAuth } from '@/lib/auth'
import { Shield, Award, ExternalLink, Settings, LogOut } from 'lucide-react'

export function AccountPage() {
  const { user, logout } = useAuth()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Account</h1>
        <p className="text-sm text-[#93A29B]">Manage your profile, tier, and settings</p>
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#d4af37]/10 border border-[#d4af37]/25 text-2xl font-bold text-[#D4AF37]">
            {user?.fullName?.charAt(0) || 'S'}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{user?.fullName || 'Student'}</h2>
            <p className="text-sm text-[#93A29B]">{user?.email || 'student@example.com'}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#D4AF37]">{user?.tier?.replace(/_/g, ' ') || 'FREE FOUNDATION'}</span>
              <span className="text-[10px] text-[#93A29B]">{user?.role || 'STUDENT'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Award className="h-4 w-4 text-[#D4AF37]" />
            <span className="text-xs font-mono text-[#93A29B] tracking-wider">DESK RANK</span>
          </div>
          <span className="text-lg font-bold text-[#D4AF37]">CHART_SCOUT</span>
        </div>
        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-4 w-4 text-[#18B76B]" />
            <span className="text-xs font-mono text-[#93A29B] tracking-wider">IB STATUS</span>
          </div>
          <span className={`text-lg font-bold ${user?.ibVerified ? 'text-[#18B76B]' : 'text-[#93A29B]'}`}>
            {user?.ibVerified ? 'Verified' : 'Not Linked'}
          </span>
        </div>
        <div className="rounded-xl border border-[#d4af37]/15 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Award className="h-4 w-4 text-[#3B82F6]" />
            <span className="text-xs font-mono text-[#93A29B] tracking-wider">CERTIFICATES</span>
          </div>
          <span className="text-lg font-bold text-[#3B82F6]">0 Earned</span>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2">
        <button className="flex w-full items-center gap-3 rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-4 text-left backdrop-blur-sm hover:border-[#d4af37]/25 transition-colors">
          <Settings className="h-5 w-5 text-[#93A29B]" />
          <div>
            <span className="text-sm font-medium text-white">Account Settings</span>
            <p className="text-xs text-[#93A29B]">Update name, email, and preferences</p>
          </div>
        </button>
        <a
          href="https://achizzyfx.com/portal"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center gap-3 rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-4 text-left backdrop-blur-sm hover:border-[#d4af37]/25 transition-colors"
        >
          <ExternalLink className="h-5 w-5 text-[#93A29B]" />
          <div>
            <span className="text-sm font-medium text-white">AchizzyFX Signal Desk</span>
            <p className="text-xs text-[#93A29B]">Access your trading signals and tools</p>
          </div>
        </a>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl border border-[#DC2626]/20 bg-[rgba(220,38,38,0.05)] p-4 text-left hover:bg-[rgba(220,38,38,0.1)] transition-colors"
        >
          <LogOut className="h-5 w-5 text-[#EF4444]" />
          <div>
            <span className="text-sm font-medium text-[#EF4444]">Sign Out</span>
            <p className="text-xs text-[#93A29B]">End your current session</p>
          </div>
        </button>
      </div>
    </div>
  )
}
