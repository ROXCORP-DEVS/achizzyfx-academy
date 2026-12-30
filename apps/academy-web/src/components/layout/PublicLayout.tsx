import { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { ExternalLink, Menu, X } from 'lucide-react'
import { useOnboarding } from '@/components/onboarding/OnboardingDialog'

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { openOnboarding } = useOnboarding()

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="min-h-screen" style={{ background: 'radial-gradient(circle at 50% 0%, #0b1e14 0%, #060d0a 58%, #040907 100%)' }}>
      {/* ═══ NAVBAR ═════════════════════════════════════════════════════════ */}
      <header className="fixed top-0 z-40 w-full border-b border-[#d4af37]/10 bg-[#07130d]/90 backdrop-blur-xl saturate-150">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-6">
          <NavLink to="/" onClick={closeMenu} aria-label="AchizzyFX Academy home" className="flex items-center gap-3 group">
            <img
              src="/brand/achizzyfx-academy-mark.png"
              alt=""
              className="h-11 w-11 object-contain transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white leading-tight">Achizzy<span className="text-[#d4af37]">FX</span></span>
              <span className="text-[10px] font-mono text-[#93A29B] tracking-wider">ACADEMY</span>
            </div>
          </NavLink>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            <NavLink to="/courses" className="nav-link text-sm font-medium text-[#CFD9D4]">Courses</NavLink>
            <NavLink to="/pricing" className="nav-link text-sm font-medium text-[#CFD9D4]">Pricing</NavLink>
            <a href="https://achizzyfx.com" target="_blank" rel="noopener noreferrer" className="nav-link flex items-center gap-1 text-sm font-medium text-[#93A29B]">
              Main Site <ExternalLink className="h-3 w-3" />
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <NavLink
              to="/login"
              onClick={closeMenu}
              className="hidden sm:inline-flex text-sm font-medium text-[#CFD9D4] hover:text-white transition-colors px-3 py-2"
            >
              Sign In
            </NavLink>
            <button
              type="button"
              onClick={() => {
                closeMenu()
                openOnboarding()
              }}
              className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(212,175,55,0.3)]"
              style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
            >
              Start Learning
            </button>
            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-academy-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/20 text-[#CFD9D4] transition-colors hover:border-[#d4af37]/50 hover:text-white md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav id="mobile-academy-navigation" aria-label="Mobile navigation" className="border-t border-[#d4af37]/10 bg-[#07130d] px-6 py-4 md:hidden">
            <div className="mx-auto flex max-w-[1200px] flex-col gap-1">
              <NavLink onClick={closeMenu} to="/courses" className="rounded-lg px-3 py-3 text-sm font-medium text-[#CFD9D4] hover:bg-white/[0.04]">Courses</NavLink>
              <NavLink onClick={closeMenu} to="/pricing" className="rounded-lg px-3 py-3 text-sm font-medium text-[#CFD9D4] hover:bg-white/[0.04]">Pricing</NavLink>
              <a onClick={closeMenu} href="https://achizzyfx.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium text-[#CFD9D4] hover:bg-white/[0.04]">
                Main Site <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </nav>
        )}

        {/* Gold progress line on bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/20 to-transparent" />
      </header>

      {/* ═══ CONTENT ════════════════════════════════════════════════════════ */}
      <main className="pt-[72px]">
        <Outlet />
      </main>

      {/* ═══ FOOTER ═════════════════════════════════════════════════════════ */}
      <footer className="relative border-t border-[#d4af37]/10 bg-[#07130D] py-16">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.03) 0%, transparent 50%)' }} aria-hidden="true" />

        <div className="mx-auto max-w-[1200px] px-6 relative">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <img src="/brand/achizzyfx-academy-mark.png" alt="" className="h-10 w-10 object-contain" />
                <span className="text-sm font-bold text-white">Achizzy<span className="text-[#d4af37]">FX</span> Academy</span>
              </div>
              <p className="text-sm text-[#93A29B] leading-relaxed max-w-xs">
                Discipline-first forex education. Master risk management and the Aegis Filter System through interactive drills and live mentorship.
              </p>
              <div className="mt-5 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#18b76b] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#18b76b]" />
                </span>
                <span className="text-[10px] font-mono font-semibold text-[#34d399] tracking-wider">DESK ONLINE</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-[#d4af37] tracking-wider mb-4">ACADEMY</h4>
              <div className="space-y-3">
                <NavLink to="/courses" className="block text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">Courses</NavLink>
                <NavLink to="/pricing" className="block text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">Pricing</NavLink>
                <NavLink to="/login" className="block text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">Student Login</NavLink>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-[#d4af37] tracking-wider mb-4">ECOSYSTEM</h4>
              <div className="space-y-3">
                <a href="https://achizzyfx.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">
                  AchizzyFX Main <ExternalLink className="h-3 w-3" />
                </a>
                <a href="/portal" className="flex items-center gap-1.5 text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">
                  Signal Portal
                </a>
                <a href="https://t.me/AchizzyFX" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">
                  Telegram Channel <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-[#d4af37]/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#93A29B]/70">
              &copy; {new Date().getFullYear()} AchizzyFX Academy. Trading involves risk.
            </p>
            <p className="text-xs text-[#93A29B]/50">
              Abuja, Nigeria
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
