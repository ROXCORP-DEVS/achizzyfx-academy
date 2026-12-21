import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useSidebar } from '@/stores/sidebarStore'
import { useAuth } from '@/lib/auth'
import {
  LayoutDashboard, TrendingUp, Bot, CreditCard, BookOpen,
  Menu, ChevronLeft, X, ExternalLink, BarChart3, Home, User,
} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const NAV_ITEMS = [
  { key: 'desk', label: 'Dashboard', href: '/portal', icon: LayoutDashboard, exact: true },
  { key: 'signals', label: 'Signals', href: '/portal/signals', icon: TrendingUp },
  { key: 'autotrade', label: 'Auto-Trade', href: '/portal/autotrade', icon: Bot },
  { key: 'journal', label: 'Journal', href: '/portal/journal', icon: BarChart3 },
  { key: 'academy', label: 'Academy', href: '/portal/academy', icon: BookOpen },
  { key: 'billing', label: 'Billing', href: '/portal/billing', icon: CreditCard },
]

// Mobile bottom nav - top 5 most used
const MOBILE_NAV = [
  { key: 'desk', label: 'Home', href: '/portal', icon: Home, exact: true },
  { key: 'signals', label: 'Signals', href: '/portal/signals', icon: TrendingUp },
  { key: 'autotrade', label: 'Auto', href: '/portal/autotrade', icon: Bot },
  { key: 'academy', label: 'Learn', href: '/portal/academy', icon: BookOpen },
  { key: 'account', label: 'Profile', href: '/portal/account', icon: User },
]

export function PortalLayout() {
  const { collapsed, mobileOpen, setMobileOpen, toggle } = useSidebar()
  const { user, logout } = useAuth()
  const location = useLocation()

  const displayName = user?.fullName?.split(' ')[0] || user?.telegramUsername || 'Trader'
  const tierLabel = user?.tier === 'ELITE_DESK' ? 'Elite Desk'
    : user?.tier === 'IB_PRO' ? 'IB Pro'
    : 'Foundation'

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-14 items-center border-b border-[#d4af37]/10 px-4', collapsed && 'justify-center px-2')}>
        <NavLink to="/portal" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/25 shadow-[0_0_12px_rgba(212,175,55,0.15)]">
            <svg className="h-[18px] w-[18px] text-[#d4af37]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white leading-tight">Achizzy<span className="text-[#d4af37]">FX</span></span>
              <span className="text-[10px] text-slate-500 leading-tight font-mono tracking-wide">TRADING DESK</span>
            </div>
          )}
        </NavLink>
        <button onClick={() => setMobileOpen(false)} className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-white/[0.06] hover:text-white lg:hidden">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3 scrollbar-hide">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = item.exact
            ? location.pathname === item.href
            : location.pathname.startsWith(item.href)
          return (
            <NavLink
              key={item.key}
              to={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive ? 'text-[#f3d97d] bg-[#d4af37]/10 shadow-[inset_0_0_12px_rgba(212,175,55,0.08)]' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200',
                collapsed && 'justify-center px-2',
              )}
            >
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-5 rounded-r-full bg-[#d4af37] shadow-[0_0_8px_rgba(212,175,55,0.6)]" />}
              {Icon && <Icon className={cn('h-[18px] w-[18px] shrink-0', isActive ? 'text-[#d4af37]' : 'text-slate-500 group-hover:text-slate-300')} />}
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-[#d4af37]/10 p-3 space-y-0.5">
        <NavLink
          to="/portal/account"
          onClick={() => setMobileOpen(false)}
          className={cn(
            'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
            location.pathname.startsWith('/portal/account') ? 'text-[#f3d97d] bg-[#d4af37]/10' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200',
            collapsed && 'justify-center px-2',
          )}
        >
          {location.pathname.startsWith('/portal/account') && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-5 rounded-r-full bg-[#d4af37] shadow-[0_0_8px_rgba(212,175,55,0.6)]" />}
          <span className={cn('h-[18px] w-[18px] shrink-0 flex items-center justify-center rounded-full bg-[#12291f] text-[10px] font-bold text-[#d4af37]')}>
            {displayName.charAt(0).toUpperCase()}
          </span>
          {!collapsed && <span>Account</span>}
        </NavLink>

        <button onClick={toggle} className={cn('hidden lg:flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-500 hover:bg-white/[0.04] hover:text-slate-300 transition-colors', collapsed && 'justify-center px-2')}>
          <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>

      {user && !collapsed && (
        <div className="border-t border-[#d4af37]/10 p-3">
          <div className="relative flex items-center gap-2 rounded-lg bg-[#d4af37]/[0.06] border border-[#d4af37]/20 px-3 py-2.5 overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-40" style={{ inset: '-40%', background: 'conic-gradient(from 0deg, transparent 0deg, transparent 280deg, rgba(212, 175, 55, 0.4) 320deg, transparent 360deg)', animation: 'rotateBorderBeam 8s linear infinite' }} aria-hidden="true" />
            <div className="h-2 w-2 rounded-full bg-[#18b76b] shadow-[0_0_6px_rgba(24,183,107,0.6)] relative z-10" />
            <span className="text-xs font-semibold text-[#f3d97d] relative z-10">{tierLabel}</span>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen selection:bg-[#d4af37]/30 selection:text-[#f3d97d]" style={{ background: 'radial-gradient(circle at 50% 0%, #0b1e14 0%, #060d0a 58%, #040907 100%)' }}>
      <div className="fixed rounded-full pointer-events-none z-[1]" style={{ width: '40vw', height: '40vw', maxWidth: 560, maxHeight: 560, top: '-10%', left: '-6%', background: 'radial-gradient(circle, rgba(24, 183, 107, 0.18) 0%, rgba(24, 183, 107, 0) 70%)', filter: 'blur(100px)', animation: 'orbBreathe 11s ease-in-out infinite' }} aria-hidden="true" />
      <div className="fixed rounded-full pointer-events-none z-[1]" style={{ width: '38vw', height: '38vw', maxWidth: 520, maxHeight: 520, bottom: '-12%', right: '-6%', background: 'radial-gradient(circle, rgba(212, 175, 55, 0.15) 0%, rgba(212, 175, 55, 0) 70%)', filter: 'blur(100px)', animation: 'orbBreathe 13s ease-in-out infinite reverse' }} aria-hidden="true" />

      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />}

      <aside className={cn('fixed inset-y-0 left-0 z-50 w-60 transition-transform duration-200 lg:hidden', mobileOpen ? 'translate-x-0' : '-translate-x-full')} style={{ background: 'linear-gradient(180deg, #07130d 0%, #050c09 100%)' }}>
        {sidebarContent}
      </aside>

      <aside className={cn('hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 border-r border-[#d4af37]/10 transition-all duration-200', collapsed ? 'lg:w-[68px]' : 'lg:w-60')} style={{ background: 'linear-gradient(180deg, #07130d 0%, #050c09 100%)' }}>
        {sidebarContent}
      </aside>

      <div className={cn('relative z-10 flex flex-col transition-all pb-16 lg:pb-0', collapsed ? 'lg:pl-[68px]' : 'lg:pl-60')}>
        <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-[#d4af37]/10 bg-[#07130d]/85 backdrop-blur-xl px-4">
          <button onClick={() => setMobileOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white lg:hidden">
            <Menu className="h-5 w-5" />
          </button>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#18b76b]/10 border border-[#18b76b]/25 text-[9px] font-mono font-semibold text-[#34d399] tracking-wider">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34d399] opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#18b76b]" />
              </span>
              DESK ONLINE
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/[0.06] transition-colors border border-transparent hover:border-[#d4af37]/20">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#12291f] text-xs font-bold text-[#d4af37] ring-1 ring-[#d4af37]/30">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden md:flex flex-col items-start">
                    <span className="text-xs font-medium text-white/90 leading-tight">{displayName}</span>
                    <span className="text-[10px] leading-tight text-[#93A29B]">{tierLabel}</span>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-[#0B1C15] border-[#d4af37]/20">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <span className="text-sm font-medium text-white">{displayName}</span>
                    {user?.telegramUsername && <span className="text-xs text-slate-400">@{user.telegramUsername}</span>}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-[#d4af37]/10" />
                <DropdownMenuItem onClick={() => window.open('https://achizzyfx.com', '_blank')} className="text-slate-300 focus:bg-[#d4af37]/10 focus:text-[#f3d97d]">
                  <ExternalLink className="mr-2 h-4 w-4" /> Main Site
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="text-slate-300 focus:bg-[#d4af37]/10 focus:text-[#f3d97d]">
                  <a href="/portal/account">Account Settings</a>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[#d4af37]/10" />
                <DropdownMenuItem onClick={() => { logout(); window.location.href = '/' }} className="text-slate-300 focus:bg-[#d4af37]/10 focus:text-[#f3d97d]">Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-6">
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-30 lg:hidden border-t border-[#d4af37]/10 bg-[#07130d]/95 backdrop-blur-xl">
          <div className="flex items-center justify-around px-2 py-2">
            {MOBILE_NAV.map((item) => {
              const Icon = item.icon
              const isActive = item.exact
                ? location.pathname === item.href
                : location.pathname.startsWith(item.href)
              return (
                <NavLink
                  key={item.key}
                  to={item.href}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-lg px-3 py-2 min-w-[64px] transition-all',
                    isActive
                      ? 'text-[#f3d97d]'
                      : 'text-slate-500 active:text-slate-300'
                  )}
                >
                  <div className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl transition-all',
                    isActive
                      ? 'bg-[#d4af37]/15 shadow-[0_0_12px_rgba(212,175,55,0.2)]'
                      : 'bg-transparent'
                  )}>
                    <Icon className={cn('h-5 w-5', isActive ? 'text-[#d4af37]' : 'text-slate-500')} />
                  </div>
                  <span className="text-[10px] font-medium">{item.label}</span>
                  {isActive && <div className="absolute bottom-1 w-8 h-0.5 rounded-full bg-[#d4af37]" />}
                </NavLink>
              )
            })}
          </div>
          {/* Safe area for iOS */}
          <div className="h-[env(safe-area-inset-bottom)]" />
        </nav>
      </div>
    </div>
  )
}
