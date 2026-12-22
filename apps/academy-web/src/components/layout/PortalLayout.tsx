import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useSidebar } from '@/stores/sidebarStore'
import { useAuth } from '@/lib/auth'
import {
  LayoutDashboard, TrendingUp, Bot, CreditCard, BookOpen, Calculator,
  Menu, ChevronLeft, X, ExternalLink, BarChart3, Home, User, LogOut,
} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AmbientBackground } from '@/components/shared/AmbientBackground'

const NAV_ITEMS = [
  { key: 'desk', label: 'Dashboard', href: '/portal', icon: LayoutDashboard, exact: true },
  { key: 'signals', label: 'Signals', href: '/portal/signals', icon: TrendingUp },
  { key: 'autotrade', label: 'Auto-Trade', href: '/portal/autotrade', icon: Bot },
  { key: 'journal', label: 'Journal', href: '/portal/journal', icon: BarChart3 },
  { key: 'academy', label: 'Academy', href: '/portal/academy', icon: BookOpen },
  { key: 'tools', label: 'Tools', href: '/portal/toolkit', icon: Calculator },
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

const TIER_LABELS: Record<string, string> = {
  unverified: 'Guest Access',
  ib_verified: 'IB Verified',
  auto_trade: 'Auto-Trade',
  academy: 'Academy',
  full: 'Elite Desk',
}

function isActiveHref(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname.startsWith(href)
}

function initialsOf(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'A'
}

function MemberAvatar({ src, name, size = 'md' }: { src?: string | null; name: string; size?: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'h-7 w-7 text-[10px]' : 'h-8 w-8 text-xs'
  if (src) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        className={cn(box, 'rounded-full object-cover ring-1 ring-[var(--border-strong)]')}
      />
    )
  }
  return (
    <div className={cn(box, 'flex items-center justify-center rounded-full bg-[var(--ink-raised)] font-bold text-[var(--gold)] ring-1 ring-[var(--border-strong)]')}>
      {initialsOf(name)}
    </div>
  )
}

type NavEntry = { key: string; label: string; href: string; icon: typeof Home; exact?: boolean }

function NavItem({ item, pathname, collapsed, onNavigate }: { item: NavEntry; pathname: string; collapsed: boolean; onNavigate: () => void }) {
  const active = isActiveHref(pathname, item.href, item.exact)
  const Icon = item.icon
  return (
    <NavLink
      to={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
        active
          ? 'bg-[#d4af37]/10 text-[var(--gold-soft)] shadow-[inset_0_0_12px_rgba(212,175,55,0.08)]'
          : 'text-[var(--text-tertiary)] hover:bg-white/[0.04] hover:text-[var(--text-secondary)]',
        collapsed && 'justify-center px-2',
      )}
    >
      {active && (
        <div className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-r-full bg-[var(--gold)] shadow-[0_0_8px_rgba(212,175,55,0.6)]" />
      )}
      <Icon className={cn('h-[18px] w-[18px] shrink-0 transition-colors', active ? 'text-[var(--gold)]' : 'text-[var(--text-disabled)] group-hover:text-[var(--text-secondary)]')} />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {/* Collapsed rail keeps the label available on hover instead of hiding it. */}
      {collapsed && (
        <span className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded-md border border-[var(--border-default)] bg-[var(--popover)] px-2 py-1 text-xs text-[var(--text-secondary)] opacity-0 shadow-lg transition-opacity group-hover:opacity-100 lg:block">
          {item.label}
        </span>
      )}
    </NavLink>
  )
}

export function PortalLayout() {
  const { collapsed, mobileOpen, setMobileOpen, toggle } = useSidebar()
  const { user, logout } = useAuth()
  const location = useLocation()

  const displayName = user?.fullName || user?.first_name || user?.username || 'Trader'
  const tierLabel = TIER_LABELS[user?.access_tier ?? 'unverified'] ?? 'Member'
  const current = NAV_ITEMS.find((item) => isActiveHref(location.pathname, item.href, item.exact))
  const closeMobile = () => setMobileOpen(false)

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-14 items-center border-b border-[var(--border-subtle)] px-4', collapsed && 'justify-center px-2')}>
        <NavLink to="/portal" onClick={closeMobile} className="group flex items-center gap-2.5" aria-label="AchizzyFX Trading Desk Home">
          <div className="desk-chip h-8 w-8 rounded-lg">
            <svg className="h-[18px] w-[18px] text-[var(--gold)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-bold leading-tight text-white">
                Achizzy<span className="text-[var(--gold)]">FX</span>
              </span>
              <span className="desk-label leading-tight">Trading Desk</span>
            </div>
          )}
        </NavLink>
        <button
          onClick={closeMobile}
          aria-label="Close navigation"
          className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-tertiary)] transition-colors hover:bg-white/[0.06] hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="desk-scroll flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Portal navigation">
        {!collapsed && <p className="desk-label mb-1.5 px-3 pt-1">Desk</p>}
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.key} item={item} pathname={location.pathname} collapsed={collapsed} onNavigate={closeMobile} />
        ))}
      </nav>

      <div className="border-t border-[var(--border-subtle)] p-3 space-y-0.5">
        <NavItem
          item={{ key: 'account', label: 'Account', href: '/portal/account', icon: User }}
          pathname={location.pathname}
          collapsed={collapsed}
          onNavigate={closeMobile}
        />
        <button
          onClick={toggle}
          className={cn(
            'hidden w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text-tertiary)] transition-colors hover:bg-white/[0.04] hover:text-[var(--text-secondary)] lg:flex',
            collapsed && 'justify-center px-2',
          )}
        >
          <ChevronLeft className={cn('h-4 w-4 transition-transform duration-200', collapsed && 'rotate-180')} />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>

      {user && !collapsed && (
        <div className="border-t border-[var(--border-subtle)] p-3">
          <div className="glass-elevated desk-beam relative flex items-center gap-2 overflow-hidden rounded-lg px-3 py-2.5">
            <span className="relative z-10 h-2 w-2 rounded-full bg-[var(--emerald)] shadow-[0_0_6px_rgba(24,183,107,0.6)]" />
            <span className="relative z-10 text-xs font-semibold text-[var(--gold-soft)]">{tierLabel}</span>
            {user.academyActive && <span className="desk-label relative z-10 ml-auto">Active</span>}
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div
      className="min-h-screen selection:bg-[#d4af37]/30 selection:text-[var(--gold-soft)]"
      style={{ background: 'radial-gradient(circle at 50% 0%, #0b1e14 0%, #060d0a 58%, #040907 100%)' }}
    >
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[var(--gold)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[var(--ink)]">
        Skip to content
      </a>
      <AmbientBackground variant="portal" />

      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden" onClick={closeMobile} aria-hidden="true" />}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-60 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        style={{ background: 'linear-gradient(180deg, #07130d 0%, #050c09 100%)' }}
      >
        {sidebarContent}
      </aside>

      <aside
        className={cn(
          'hidden border-r border-[var(--border-subtle)] transition-all duration-200 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col',
          collapsed ? 'lg:w-[68px]' : 'lg:w-60',
        )}
        style={{ background: 'linear-gradient(180deg, #07130d 0%, #050c09 100%)' }}
      >
        {sidebarContent}
      </aside>

      <div className={cn('relative z-10 flex flex-col pb-16 transition-all lg:pb-0', collapsed ? 'lg:pl-[68px]' : 'lg:pl-60')}>
        <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-[var(--border-subtle)] bg-[#07130d]/85 px-4 backdrop-blur-xl">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-white/[0.06] hover:text-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {current && (
            <div className="min-w-0">
              <p className="desk-label leading-none">{new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
              <p className="truncate text-sm font-bold tracking-tight text-white">{current.label}</p>
            </div>
          )}

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-full border border-[#18b76b]/25 bg-[#18b76b]/10 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-wider text-[var(--emerald-soft)] sm:flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--emerald-soft)] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--emerald)]" />
              </span>
              DESK ONLINE
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-[var(--border-strong)] hover:bg-white/[0.04]">
                  <MemberAvatar src={user?.photo_url} name={displayName} />
                  <div className="hidden flex-col items-start md:flex">
                    <span className="text-xs font-medium leading-tight text-white/90">{displayName}</span>
                    <span className="text-[10px] leading-tight text-[var(--text-tertiary)]">{tierLabel}</span>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 border-[var(--border-strong)] bg-[var(--popover)]">
                <DropdownMenuLabel>
                  <div className="flex items-center gap-2.5">
                    <MemberAvatar src={user?.photo_url} name={displayName} />
                    <div className="min-w-0 flex flex-col">
                      <span className="truncate text-sm font-medium text-white">{displayName}</span>
                      {user?.email && <span className="truncate text-xs text-[var(--text-tertiary)]">{user.email}</span>}
                      {!user?.email && user?.username && <span className="text-xs text-[var(--text-tertiary)]">@{user.username}</span>}
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-[var(--border-subtle)]" />
                <DropdownMenuItem onClick={() => window.open('https://achizzyfx.com', '_blank', 'noopener')} className="text-[var(--text-secondary)] focus:bg-[#d4af37]/10 focus:text-[var(--gold-soft)]">
                  <ExternalLink className="mr-2 h-4 w-4" /> Main Site
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="text-[var(--text-secondary)] focus:bg-[#d4af37]/10 focus:text-[var(--gold-soft)]">
                  <a href="/portal/account"><User className="mr-2 h-4 w-4" /> Account Settings</a>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[var(--border-subtle)]" />
                <DropdownMenuItem
                  onClick={() => { logout(); window.location.href = '/' }}
                  className="text-[var(--text-secondary)] focus:bg-[#DC2626]/10 focus:text-[#F87171]"
                >
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-6" style={{ viewTransitionName: 'portal-content' }}>
          <Outlet />
        </main>

        {/* Mobile bottom navigation */}
        <nav
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-subtle)] bg-[#07130d]/95 backdrop-blur-xl lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex items-center justify-around px-2 py-2">
            {MOBILE_NAV.map((item) => {
              const Icon = item.icon
              const active = isActiveHref(location.pathname, item.href, item.exact)
              return (
                <NavLink
                  key={item.key}
                  to={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex min-w-[64px] flex-col items-center gap-1 rounded-lg px-3 py-2 transition-all',
                    active ? 'text-[var(--gold-soft)]' : 'text-[var(--text-disabled)] active:text-[var(--text-tertiary)]',
                  )}
                >
                  <span className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300',
                    active && 'bg-[#d4af37]/15 shadow-[0_0_12px_rgba(212,175,55,0.2)]',
                  )}>
                    <Icon className={cn('h-5 w-5', active ? 'text-[var(--gold)]' : 'text-[var(--text-disabled)]')} />
                  </span>
                  <span className="text-[10px] font-medium">{item.label}</span>
                  {active && <span className="absolute bottom-0.5 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-[var(--gold)]" />}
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
