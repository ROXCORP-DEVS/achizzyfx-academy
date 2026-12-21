import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import { Shield, GraduationCap, ArrowRight, Loader2 } from 'lucide-react'

declare global {
  interface Window {
    onTelegramAuth: (user: any) => void
  }
}

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [isLogin, setIsLogin] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    window.onTelegramAuth = async (user: any) => {
      setIsLogin(true)
      setError('')
      try {
        const res = await fetch(`${(import.meta as any).env?.VITE_API_URL || 'https://achizzyfx-api-production.up.railway.app'}/api/v1/auth/telegram`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(user)
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.message || 'Telegram auth failed')
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        navigate('/portal')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Telegram auth failed')
      } finally {
        setIsLogin(false)
      }
    }

    const script = document.createElement('script')
    script.src = 'https://telegram.org/js/telegram-widget.js?22'
    script.async = true
    script.setAttribute('data-telegram-login', 'rox_auth_2_bot')
    script.setAttribute('data-size', 'large')
    script.setAttribute('data-radius', '20')
    script.setAttribute('data-onauth', 'onTelegramAuth(user)')
    script.setAttribute('data-request-access', 'write')
    document.getElementById('telegram-widget-container')?.appendChild(script)

    return () => {
      window.onTelegramAuth = undefined as any
    }
  }, [navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !fullName) { setError('Please fill in all fields'); return }

    setIsLogin(true)
    try {
      const fp = navigator.userAgent + Date.now()
      await login(email, fullName, fp)
      navigate('/portal')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setIsLogin(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4" style={{ background: 'radial-gradient(circle at 50% 0%, #0b1e14 0%, #060d0a 58%, #040907 100%)' }}>
      {/* Ambient orbs */}
      <div className="fixed rounded-full pointer-events-none" style={{ width: '50vw', height: '50vw', maxWidth: 600, maxHeight: 600, top: '-15%', left: '-10%', background: 'radial-gradient(circle, rgba(212, 175, 55, 0.12) 0%, rgba(212, 175, 55, 0) 70%)', filter: 'blur(100px)', animation: 'orbBreathe 11s ease-in-out infinite' }} aria-hidden="true" />
      <div className="fixed rounded-full pointer-events-none" style={{ width: '45vw', height: '45vw', maxWidth: 550, maxHeight: 550, bottom: '-10%', right: '-8%', background: 'radial-gradient(circle, rgba(24, 183, 107, 0.10) 0%, rgba(24, 183, 107, 0) 70%)', filter: 'blur(100px)', animation: 'orbBreathe 13s ease-in-out infinite reverse' }} aria-hidden="true" />

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="relative rounded-2xl border border-[#d4af37]/20 bg-[rgba(8,20,14,0.86)] p-8 shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-[22px]">
          {/* Rotating border beam */}
          <div className="absolute inset-0 rounded-2xl pointer-events-none overflow-hidden" aria-hidden="true">
            <div className="absolute inset-[-40%] opacity-20" style={{ background: 'conic-gradient(from 0deg, transparent 0deg, transparent 280deg, rgba(212, 175, 55, 0.6) 320deg, transparent 360deg)', animation: 'rotateBorderBeam 8s linear infinite' }} />
          </div>

          <div className="relative">
            {/* Logo */}
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
                <GraduationCap className="h-6 w-6 text-[#d4af37]" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Achizzy<span className="text-[#d4af37]">FX</span> Academy</h1>
                <p className="text-[10px] font-mono text-[#93A29B] tracking-wider">DISCIPLINE-FIRST TRAINING</p>
              </div>
            </div>

            <h2 className="text-center text-xl font-bold text-white mb-2">Welcome to the Desk</h2>
            <p className="text-center text-sm text-[#93A29B] mb-8">Sign in to access your courses, drills, and progress.</p>

            {error && (
              <div className="mb-4 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#FF7A8A]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ibrahim Musa"
                  className="w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 transition-all"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trader@example.com"
                  className="w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={isLogin}
                className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)] disabled:opacity-50 disabled:translate-y-0"
                style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
              >
                {isLogin ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing In...</> : <>Enter Academy <ArrowRight className="h-4 w-4" /></>}
              </button>
            </form>

            {/* Telegram Login Widget */}
            <div className="mt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#d4af37]/30 to-transparent" />
                <span className="text-xs font-semibold text-[#93A29B]">OR</span>
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#d4af37]/30 to-transparent" />
              </div>
              <div id="telegram-widget-container" className="flex justify-center" />
            </div>

            <div className="mt-6 text-center">
              <p className="text-xs text-[#93A29B]">
                Coming from the main site?{' '}
                <a href="https://achizzyfx.com/auth/login" className="text-[#D4AF37] hover:text-[#F0D98C] transition-colors">
                  Sign in via AchizzyFX
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Back link */}
        <div className="mt-6 text-center">
          <a href="/" className="text-xs text-[#93A29B] hover:text-[#D4AF37] transition-colors">&larr; Back to Academy Home</a>
        </div>
      </div>
    </div>
  )
}
