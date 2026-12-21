import { Outlet, NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Shield, ExternalLink } from 'lucide-react'

export function PublicLayout() {
  return (
    <div className="min-h-screen" style={{ background: 'radial-gradient(circle at 50% 0%, #0b1e14 0%, #060d0a 58%, #040907 100%)' }}>
      {/* Navbar */}
      <header className="fixed top-0 z-40 w-full border-b border-[#d4af37]/10 bg-[#07130d]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-6">
          <NavLink to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4af37]/25 bg-[#d4af37]/10 shadow-[0_0_12px_rgba(212,175,55,0.15)]">
              <Shield className="h-5 w-5 text-[#d4af37]" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white leading-tight">Achizzy<span className="text-[#d4af37]">FX</span></span>
              <span className="text-[10px] font-mono text-[#93A29B] tracking-wider">ACADEMY</span>
            </div>
          </NavLink>

          <nav className="hidden md:flex items-center gap-6">
            <a href="/courses" className="text-sm font-medium text-[#CFD9D4] hover:text-[#D4AF37] transition-colors">Courses</a>
            <a href="/pricing" className="text-sm font-medium text-[#CFD9D4] hover:text-[#D4AF37] transition-colors">Pricing</a>
            <a href="https://achizzyfx.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm font-medium text-[#93A29B] hover:text-[#D4AF37] transition-colors">
              Main Site <ExternalLink className="h-3 w-3" />
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a href="https://achizzyfx.com/auth/login" className="hidden sm:inline-flex text-sm font-medium text-[#CFD9D4] hover:text-white transition-colors px-3 py-2">
              Sign In
            </a>
            <NavLink
              to="/login"
              className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-bold transition-all hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
            >
              Enroll Now
            </NavLink>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="pt-[72px]">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-[#d4af37]/10 bg-[#07130D] py-12">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-5 w-5 text-[#d4af37]" />
                <span className="text-sm font-bold text-white">Achizzy<span className="text-[#d4af37]">FX</span> Academy</span>
              </div>
              <p className="text-sm text-[#93A29B] leading-relaxed">
                Discipline-first forex education. Master risk management and the Aegis Filter System through interactive drills and live mentorship.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#d4af37] tracking-wider mb-3">ACADEMY</h4>
              <div className="space-y-2">
                <a href="/courses" className="block text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">Courses</a>
                <a href="/pricing" className="block text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">Pricing</a>
                <a href="/login" className="block text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">Student Login</a>
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#d4af37] tracking-wider mb-3">ECOSYSTEM</h4>
              <div className="space-y-2">
                <a href="https://achizzyfx.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">
                  AchizzyFX Main <ExternalLink className="h-3 w-3" />
                </a>
                <a href="https://achizzyfx.com/portal" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">
                  Signal Portal <ExternalLink className="h-3 w-3" />
                </a>
                <a href="https://t.me/AchizzyFX" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-[#93A29B] hover:text-[#D4AF37] transition-colors">
                  Telegram Channel <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-[#d4af37]/10 pt-6 text-center">
            <p className="text-xs text-[#93A29B]">
              &copy; {new Date().getFullYear()} AchizzyFX Academy. Trading involves risk. Past performance does not guarantee future results.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
