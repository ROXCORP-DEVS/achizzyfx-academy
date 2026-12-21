import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useSidebar } from '@/stores/sidebarStore'
import { useAuth } from '@/lib/auth'
import {
  LayoutDashboard, BookOpen, Users, ShieldCheck, BarChart3,
  Menu, Bell, X, GraduationCap, ExternalLink,
} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const ADMIN_NAV = [
  { key: 'overview', label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { key: 'courses', label: 'Course Builder', href: '/admin/courses', icon: BookOpen },
  { key: 'students', label: 'Students', href: '/admin/students', icon: Users },
  { key: 'gates', label: 'Gate Review', href: '/admin/gates', icon: ShieldCheck },
  { key: 'analytics', label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
]

export function AdminLayout() {
  const { mobileOpen, setMobileOpen } = useSidebar()
  const { user, logout } = useAuth()
  const location = useLocation()

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center border-b border-[#d4af37]/10 px-4">
        <NavLink to="/admin" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/25 shadow-[0_0_12px_rgba(212,175,55,0.15)]">
            <GraduationCap className="h-[18px] w-[18px] text-[#d4af37]" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white leading-tight">Achizzy<span className="text-[#d4af37]">FX</span></span>
            <span className="text-[10px] text-slate-500 leading-tight font-mono tracking-wide">ADMIN</span>
          </div>
        </NavLink>
        <button onClick={() => setMobileOpen(false)} className="ml-auto flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-white/[0.06] hover:text-white lg:hidden">
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3 scrollbar-hide">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon
          const isActive = item.key === 'overview'
            ? location.pathname === '/admin'
            : location.pathname.startsWith(item.href)
          return (
            <NavLink
              key={item.key}
              to={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
                isActive ? 'text-[#f3d97d] bg-[#d4af37]/10 shadow-[inset_0_0_12px_rgba(212,175,55,0.08)]' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200',
              )}
            >
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-5 rounded-r-full bg-[#d4af37] shadow-[0_0_8px_rgba(212,175,55,0.6)]" />}
              <Icon className={cn('h-[18px] w-[18px] shrink-0', isActive ? 'text-[#d4af37]' : 'text-slate-500 group-hover:text-slate-300')} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-[#d4af37]/10 p-3">
        <a href="https://achizzyfx.com/admin" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-[#93A29B] hover:bg-white/[0.04] hover:text-[#D4AF37] transition-colors">
          <ExternalLink className="h-4 w-4" />
          <span>Command Center</span>
        </a>
      </div>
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
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-60 border-r border-[#d4af37]/10" style={{ background: 'linear-gradient(180deg, #07130d 0%, #050c09 100%)' }}>
        {sidebarContent}
      </aside>

      <div className="relative z-10 flex flex-col lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-[#d4af37]/10 bg-[#07130d]/85 backdrop-blur-xl px-4">
          <button onClick={() => setMobileOpen(true)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white lg:hidden">
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-sm font-semibold text-white/90">Academy Admin</h1>

          <div className="ml-auto flex items-center gap-2">
            <button className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors">
              <Bell className="h-[18px] w-[18px]" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/[0.06] transition-colors">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#12291f] text-xs font-bold text-[#d4af37] ring-1 ring-[#d4af37]/30">
                    {((user as any)?.first_name || user?.email || 'A').charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:inline text-xs font-medium text-white/90">{(user as any)?.first_name || 'Admin'}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-[#0B1C15] border-[#d4af37]/20">
                <DropdownMenuLabel>
                  <span className="text-sm font-medium text-white">{(user as any)?.first_name || user?.email || 'Admin'}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-[#d4af37]/10" />
                <DropdownMenuItem onClick={logout} className="text-slate-300 focus:bg-[#d4af37]/10 focus:text-[#f3d97d]">Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto max-w-6xl flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
