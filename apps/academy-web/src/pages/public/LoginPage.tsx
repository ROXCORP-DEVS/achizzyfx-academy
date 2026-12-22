import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import { api, AUTH_API_ORIGIN } from '@/lib/api'
import { Shield, GraduationCap, ArrowRight, Loader2, Mail, Lock, User, Eye, EyeOff } from 'lucide-react'

type AuthMode = 'main' | 'email-signin' | 'email-register' | 'email-verify' | 'email-forgot' | 'email-reset'

// Signing into the academy lands you in its own LMS, not the signals desk.
const ACADEMY_HOME = '/portal/academy'

export function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { refresh } = useAuth()

  const [mode, setMode] = useState<AuthMode>('main')
  const [isLogin, setIsLogin] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [telegramUsername, setTelegramUsername] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [emailCode, setEmailCode] = useState('')
  const [otpNotice, setOtpNotice] = useState('')
  const [resetCode, setResetCode] = useState('')
  const [newPassword, setNewPassword] = useState('')

  // Mouse spotlight tracking
  const cardRef = useRef<HTMLDivElement>(null)
  const [mousePos, setMousePos] = useState({ x: '50%', y: '50%' })

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    setMousePos({
      x: `${e.clientX - rect.left}px`,
      y: `${e.clientY - rect.top}px`,
    })
  }, [])

  // Handle OIDC callback - detect ?oidc=success and fetch user data from cookie session
  const returnToParam = searchParams.get('return_to')
  const returnToPath =
    returnToParam && /^\/(portal|onboarding)(\/|$)/.test(returnToParam) ? returnToParam : ACADEMY_HOME
  const oidcHandled = useRef(false)

  useEffect(() => {
    const oidcSuccess = searchParams.get('oidc') === 'success'
    const oidcError = searchParams.get('error')
    if (!oidcSuccess && !oidcError) return
    // StrictMode re-runs effects in dev, and the query params outlive the handler,
    // so the session exchange must be claimed exactly once.
    if (oidcHandled.current) return
    oidcHandled.current = true

    if (oidcError) {
      setError(
        oidcError === 'INVALID_STATE'
          ? 'Your Telegram session expired. Please try signing in again.'
          : oidcError === 'MISSING_CODE'
            ? 'Telegram did not complete the sign-in. Please try again.'
            : oidcError === 'CONFIG_ERROR'
              ? 'Telegram sign-in is unavailable right now. Please use email and password.'
              : 'Telegram sign-in failed. Please try again or use email and password.',
      )
      setMode('main')
      navigate('/login', { replace: true })
      return
    }

    setIsLogin(true)
    refresh()
      .then((user) => {
        if (user) navigate(returnToPath, { replace: true })
        else {
          setError('Failed to complete sign in. Please try again.')
          setIsLogin(false)
          navigate('/login', { replace: true })
        }
      })
      .catch(() => {
        setError('Failed to complete sign in. Please try again.')
        setIsLogin(false)
        navigate('/login', { replace: true })
      })
  }, [searchParams, navigate, returnToPath, refresh])

  const handleOidcLogin = () => {
    const params = new URLSearchParams({ app: 'academy', return_to: returnToPath })
    window.location.href = `${AUTH_API_ORIGIN}/api/auth/telegram-oidc/authorize?${params.toString()}`
  }

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) { setError('Passwords do not match'); return }
    if (password.length < 8 || !/\d/.test(password)) { setError('Password must be at least 8 characters and contain a number'); return }
    const handle = telegramUsername.replace(/^@/, '').trim()
    if (!handle) { setError('Telegram @username is required to finish registration'); return }

    setIsLogin(true)
    try {
      // aegisbot: register is a pending two-step flow. Body is snake_case and
      // telegram_username must already exist in the users table. Nothing is
      // persisted until verify-email succeeds. The code is DM'd on Telegram.
      const res = await api.post<{ ok: true; message?: string }>('/auth/register', {
        email,
        password,
        telegram_username: handle,
      })
      setOtpNotice(res.message || `Enter the 6-digit code sent to @${handle} on Telegram.`)
      setMode('email-verify')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setIsLogin(false)
    }
  }

  const handleEmailSignin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLogin(true)
    try {
      // aegisbot returns { ok, user } and sets the session via HttpOnly cookie —
      // no token in the body. Re-read /me through the shared cookie to hydrate.
      await api.post('/auth/login', { email, password })
      const user = await refresh()
      if (!user) throw new Error('Signed in but could not load your profile.')
      navigate(returnToPath)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setIsLogin(false)
    }
  }

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (emailCode.length !== 6) { setError('Enter the 6-digit code'); return }

    setIsLogin(true)
    try {
      await api.post('/auth/verify-email', { email, code: emailCode })
      const user = await refresh()
      if (!user) throw new Error('Email verified but sign-in did not complete. Try signing in.')
      navigate(returnToPath)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed')
    } finally {
      setIsLogin(false)
    }
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLogin(true)
    try {
      await api.post('/auth/password-reset/request', { email })
      setMode('email-reset')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setIsLogin(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (resetCode.length !== 6) { setError('Enter the 6-digit code'); return }
    if (newPassword.length < 8 || !/\d/.test(newPassword)) { setError('Password must be at least 8 characters and contain a number'); return }

    setIsLogin(true)
    try {
      // aegisbot confirm endpoint uses snake_case new_password.
      await api.post('/auth/password-reset/confirm', { email, code: resetCode, new_password: newPassword })
      setMode('email-signin')
      setPassword(newPassword)
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed')
    } finally {
      setIsLogin(false)
    }
  }

  const inputClass = "w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 transition-all"
  const btnPrimary = "flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:translate-y-0"
  const btnPrimaryStyle = { background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' } as const

  return (
    <div className="flex min-h-screen items-center justify-center px-4" style={{ background: 'radial-gradient(circle at 50% 0%, #0b1e14 0%, #060d0a 58%, #040907 100%)' }}>
      {/* Ambient orbs */}
      <div className="fixed rounded-full pointer-events-none" style={{ width: '50vw', height: '50vw', maxWidth: 600, maxHeight: 600, top: '-15%', left: '-10%', background: 'radial-gradient(circle, rgba(212, 175, 55, 0.12) 0%, rgba(212, 175, 55, 0) 70%)', filter: 'blur(100px)', animation: 'orbBreathe 11s ease-in-out infinite' }} aria-hidden="true" />
      <div className="fixed rounded-full pointer-events-none" style={{ width: '45vw', height: '45vw', maxWidth: 550, maxHeight: 550, bottom: '-10%', right: '-8%', background: 'radial-gradient(circle, rgba(24, 183, 107, 0.10) 0%, rgba(24, 183, 107, 0) 70%)', filter: 'blur(100px)', animation: 'orbBreathe 13s ease-in-out infinite reverse' }} aria-hidden="true" />

      {/* Grid background */}
      <div className="fixed inset-0 bg-grid bg-grid-mask pointer-events-none" aria-hidden="true" />

      <div className="relative w-full max-w-md">
        {/* Card with mouse spotlight */}
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          className="relative rounded-2xl border border-[#d4af37]/20 bg-[rgba(8,20,14,0.86)] p-8 shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-[22px]"
        >
          {/* Rotating border beam */}
          <div className="absolute inset-0 rounded-2xl pointer-events-none overflow-hidden" aria-hidden="true">
            <div className="absolute inset-[-40%] opacity-20" style={{ background: 'conic-gradient(from 0deg, transparent 0deg, transparent 280deg, rgba(212, 175, 55, 0.6) 320deg, transparent 360deg)', animation: 'rotateBorderBeam 8s linear infinite' }} />
          </div>

          {/* Mouse spotlight overlay */}
          <div
            className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(420px circle at ${mousePos.x} ${mousePos.y}, rgba(212, 175, 55, 0.08), rgba(24, 183, 107, 0.03) 40%, transparent 72%)`,
            }}
            aria-hidden="true"
          />

          <div className="relative">
            {/* Logo */}
            <div className="flex items-center justify-center gap-3 mb-8 login-reveal-up" style={{ animationDelay: '0ms' }}>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 shadow-[0_0_20px_rgba(212,175,55,0.15)] animate-float-bob">
                <GraduationCap className="h-6 w-6 text-[#d4af37]" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Achizzy<span className="text-[#d4af37]">FX</span></h1>
                <p className="text-[10px] font-mono text-[#93A29B] tracking-wider">TRADING ACADEMY</p>
              </div>
            </div>

            <h2 className="login-reveal-up text-center text-xl font-bold text-white mb-2" style={{ animationDelay: '80ms' }}>Welcome to the Desk</h2>
            <p className="login-reveal-up text-center text-sm text-[#93A29B] mb-8" style={{ animationDelay: '160ms' }}>Sign in to access signals, auto-trade, and your academy.</p>

            {error && (
              <div className="mb-4 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#FF7A8A]">
                {error}
              </div>
            )}

            {/* ── Main Mode ─────────────────────────────────────────────── */}
            {mode === 'main' && (
              <>
                <button
                  onClick={handleOidcLogin}
                  className="login-reveal-up flex w-full items-center justify-center gap-3 rounded-full py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(43,180,240,0.3)]"
                  style={{ animationDelay: '240ms', background: 'linear-gradient(135deg, #2AABEE 0%, #229ED3 100%)', color: '#fff' }}
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                  </svg>
                  Sign in with Telegram <ArrowRight className="h-4 w-4" />
                </button>

                <div className="login-reveal-up mt-6" style={{ animationDelay: '320ms' }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#d4af37]/30 to-transparent" />
                    <span className="text-xs font-semibold text-[#93A29B]">OR</span>
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#d4af37]/30 to-transparent" />
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => { setMode('email-signin'); setError('') }}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#d4af37]/15 bg-white/[0.03] px-4 py-3 text-sm font-medium text-[#93A29B] transition-all hover:border-[#d4af37]/30 hover:bg-white/[0.06] hover:text-white"
                    >
                      <Mail className="h-4 w-4" />
                      Email + Password
                    </button>

                    <button
                      onClick={() => { setMode('email-register'); setError('') }}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#18b76b]/15 bg-[#18b76b]/5 px-4 py-3 text-sm font-medium text-[#93A29B] transition-all hover:border-[#18b76b]/30 hover:bg-[#18b76b]/10 hover:text-white"
                    >
                      <User className="h-4 w-4" />
                      Create Account
                    </button>
                  </div>
                </div>

                <div className="login-reveal-up mt-6 rounded-lg border border-[#18b76b]/20 bg-[#18b76b]/5 p-3" style={{ animationDelay: '400ms' }}>
                  <div className="flex items-start gap-2">
                    <Shield className="h-4 w-4 text-[#18b76b] mt-0.5 shrink-0" />
                    <p className="text-xs text-[#93A29B]">
                      New here? Start a <span className="text-[#34d399] font-semibold">free trial</span> after signing in — get live signals delivered to your Telegram.
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* ── Email Sign In ─────────────────────────────────────────── */}
            {(mode === 'email-signin' || mode === 'email-reset') && (
              <form onSubmit={mode === 'email-signin' ? handleEmailSignin : handleResetPassword} className="space-y-4">
                <h3 className="text-lg font-bold text-white">{mode === 'email-signin' ? 'Welcome back' : 'Reset Password'}</h3>

                <div>
                  <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} required />
                </div>

                {mode === 'email-signin' ? (
                  <div>
                    <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Password</label>
                    <div className="relative">
                      <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" className={inputClass} required />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#93A29B] hover:text-white">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <button type="button" onClick={() => { setMode('email-forgot'); setError('') }} className="mt-1 text-xs text-[#d4af37] hover:underline">Forgot password?</button>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Reset Code</label>
                      <input type="text" value={resetCode} onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" maxLength={6} className={`${inputClass} text-center font-mono text-lg tracking-[0.5em]`} required />
                      <p className="text-[11px] text-[#93A29B] mt-1.5">Sent to your Telegram DM and {email || 'your email'}.</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">New Password</label>
                      <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="8+ characters, incl. a number" className={inputClass} required />
                    </div>
                  </>
                )}

                <button type="submit" disabled={isLogin} className={btnPrimary} style={btnPrimaryStyle}>
                  {isLogin ? <><Loader2 className="h-4 w-4 animate-spin" /> Please wait...</> : <>{mode === 'email-signin' ? 'Sign In' : 'Reset Password'} <ArrowRight className="h-4 w-4" /></>}
                </button>

                <button type="button" onClick={() => { setMode('main'); setError('') }} className="w-full text-center text-xs text-[#93A29B] hover:text-[#d4af37] transition-colors">
                  &larr; Back
                </button>
              </form>
            )}

            {/* ── Email Register ────────────────────────────────────────── */}
            {mode === 'email-register' && (
              <form onSubmit={handleEmailRegister} className="space-y-4">
                <h3 className="text-lg font-bold text-white">Create Account</h3>

                <div>
                  <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Telegram @username</label>
                  <input type="text" value={telegramUsername} onChange={(e) => setTelegramUsername(e.target.value)} placeholder="@your_username" className={inputClass} required />
                  <p className="text-[11px] text-[#93A29B] mt-1.5">Enter the 6-digit code we send to that handle on Telegram to finish creating your account.</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Password</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8+ characters, incl. a number" className={inputClass} required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Confirm Password</label>
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat password" className={inputClass} required />
                </div>

                <button type="submit" disabled={isLogin} className={btnPrimary} style={btnPrimaryStyle}>
                  {isLogin ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating...</> : <>Create Account <ArrowRight className="h-4 w-4" /></>}
                </button>

                <button type="button" onClick={() => { setMode('main'); setError('') }} className="w-full text-center text-xs text-[#93A29B] hover:text-[#d4af37] transition-colors">
                  &larr; Back
                </button>
              </form>
            )}

            {/* ── Email Verify ──────────────────────────────────────────── */}
            {mode === 'email-verify' && (
              <form onSubmit={handleVerifyEmail} className="space-y-4">
                <h3 className="text-lg font-bold text-white">Confirm Your Telegram</h3>
                <p className="text-sm text-[#93A29B] text-center leading-relaxed">
                  {otpNotice || <>Enter the 6-digit code sent to <span className="text-white font-medium">@{telegramUsername.replace(/^@/, '')}</span> on Telegram.</>}
                </p>

                <div>
                  <input type="text" value={emailCode} onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" maxLength={6} className={`${inputClass} text-center font-mono text-lg tracking-[0.5em]`} required />
                </div>

                <button type="submit" disabled={isLogin} className={btnPrimary} style={btnPrimaryStyle}>
                  {isLogin ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying...</> : <>Verify & Sign In <ArrowRight className="h-4 w-4" /></>}
                </button>

                <button type="button" onClick={() => { setMode('main'); setError('') }} className="w-full text-center text-xs text-[#93A29B] hover:text-[#d4af37] transition-colors">
                  &larr; Back
                </button>
              </form>
            )}

            {/* ── Forgot Password ───────────────────────────────────────── */}
            {mode === 'email-forgot' && (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <h3 className="text-lg font-bold text-white">Forgot Password</h3>
                <p className="text-sm text-[#93A29B]">Enter your email and we'll send a reset code.</p>

                <div>
                  <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} required />
                </div>

                <button type="submit" disabled={isLogin} className={btnPrimary} style={btnPrimaryStyle}>
                  {isLogin ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : <>Send Reset Code <ArrowRight className="h-4 w-4" /></>}
                </button>

                <button type="button" onClick={() => { setMode('email-signin'); setError('') }} className="w-full text-center text-xs text-[#93A29B] hover:text-[#d4af37] transition-colors">
                  &larr; Back to Sign In
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-6 text-center">
          <a href="/" className="text-xs text-[#93A29B] hover:text-[#D4AF37] transition-colors">&larr; Back to Home</a>
        </div>
      </div>
    </div>
  )
}
