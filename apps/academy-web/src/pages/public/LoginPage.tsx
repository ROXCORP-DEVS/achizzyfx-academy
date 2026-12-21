import { useState } from 'react'
import { useAuth } from '@/lib/auth'
import { Shield, GraduationCap, ArrowRight, Loader2, MessageCircle, KeyRound } from 'lucide-react'
import { api } from '@/lib/api'

export function LoginPage() {
  const [mode, setMode] = useState<'main' | 'otp'>('main')
  const [otpUsername, setOtpUsername] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [otpRequestId, setOtpRequestId] = useState('')
  const [otpStep, setOtpStep] = useState<'request' | 'verify'>('request')
  const [isLogin, setIsLogin] = useState(false)
  const [error, setError] = useState('')
  const { hydrate } = useAuth()

  const handleOidcLogin = () => {
    window.location.href = '/api/auth/telegram-oidc/authorize'
  }

  const handleOtpRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!otpUsername) { setError('Enter your Telegram @username'); return }

    setIsLogin(true)
    try {
      const res = await api.post<{ sent: boolean; request_id: string; message: string }>(
        '/auth/otp/request',
        { username: otpUsername.replace(/^@+/, '') }
      )
      setOtpRequestId(res.request_id)
      setOtpStep('verify')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send code')
    } finally {
      setIsLogin(false)
    }
  }

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!otpCode || otpCode.length !== 6) { setError('Enter the 6-digit code'); return }

    setIsLogin(true)
    try {
      const res = await api.post<{ token: string; user: any }>('/auth/otp/verify', {
        request_id: otpRequestId,
        code: otpCode,
      })
      if (res.token) {
        await hydrate()
        window.location.href = '/portal'
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed')
    } finally {
      setIsLogin(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4" style={{ background: 'radial-gradient(circle at 50% 0%, #0b1e14 0%, #060d0a 58%, #040907 100%)' }}>
      <div className="fixed rounded-full pointer-events-none" style={{ width: '50vw', height: '50vw', maxWidth: 600, maxHeight: 600, top: '-15%', left: '-10%', background: 'radial-gradient(circle, rgba(212, 175, 55, 0.12) 0%, rgba(212, 175, 55, 0) 70%)', filter: 'blur(100px)', animation: 'orbBreathe 11s ease-in-out infinite' }} aria-hidden="true" />
      <div className="fixed rounded-full pointer-events-none" style={{ width: '45vw', height: '45vw', maxWidth: 550, maxHeight: 550, bottom: '-10%', right: '-8%', background: 'radial-gradient(circle, rgba(24, 183, 107, 0.10) 0%, rgba(24, 183, 107, 0) 70%)', filter: 'blur(100px)', animation: 'orbBreathe 13s ease-in-out infinite reverse' }} aria-hidden="true" />

      <div className="relative w-full max-w-md">
        <div className="relative rounded-2xl border border-[#d4af37]/20 bg-[rgba(8,20,14,0.86)] p-8 shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-[22px]">
          <div className="absolute inset-0 rounded-2xl pointer-events-none overflow-hidden" aria-hidden="true">
            <div className="absolute inset-[-40%] opacity-20" style={{ background: 'conic-gradient(from 0deg, transparent 0deg, transparent 280deg, rgba(212, 175, 55, 0.6) 320deg, transparent 360deg)', animation: 'rotateBorderBeam 8s linear infinite' }} />
          </div>

          <div className="relative">
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
                <GraduationCap className="h-6 w-6 text-[#d4af37]" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Achizzy<span className="text-[#d4af37]">FX</span></h1>
                <p className="text-[10px] font-mono text-[#93A29B] tracking-wider">TRADING DESK</p>
              </div>
            </div>

            <h2 className="text-center text-xl font-bold text-white mb-2">Welcome to the Desk</h2>
            <p className="text-center text-sm text-[#93A29B] mb-8">Sign in with Telegram to access signals, auto-trade, and your academy.</p>

            {error && (
              <div className="mb-4 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 p-3 text-sm text-[#FF7A8A]">
                {error}
              </div>
            )}

            {mode === 'main' && (
              <>
                <button
                  onClick={handleOidcLogin}
                  disabled={isLogin}
                  className="flex w-full items-center justify-center gap-3 rounded-full py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)] disabled:opacity-50 disabled:translate-y-0"
                  style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
                >
                  {isLogin ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing In...</> : (
                    <>
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                      </svg>
                      Sign in with Telegram <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <div className="mt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#d4af37]/30 to-transparent" />
                    <span className="text-xs font-semibold text-[#93A29B]">OR</span>
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#d4af37]/30 to-transparent" />
                  </div>

                  <button
                    onClick={() => setMode('otp')}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#d4af37]/20 bg-white/[0.03] px-4 py-3 text-sm font-medium text-[#93A29B] transition-all hover:border-[#d4af37]/30 hover:bg-white/[0.06] hover:text-white"
                  >
                    <KeyRound className="h-4 w-4" />
                    Sign in with @username + code
                  </button>
                </div>

                <div className="mt-6 rounded-lg border border-[#18b76b]/20 bg-[#18b76b]/5 p-3">
                  <div className="flex items-start gap-2">
                    <Shield className="h-4 w-4 text-[#18b76b] mt-0.5 shrink-0" />
                    <p className="text-xs text-[#93A29B]">
                      New here? Start a <span className="text-[#34d399] font-semibold">free trial</span> after signing in — get live signals delivered to your Telegram.
                    </p>
                  </div>
                </div>
              </>
            )}

            {mode === 'otp' && (
              <>
                {otpStep === 'request' ? (
                  <form onSubmit={handleOtpRequest} className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">Telegram @username</label>
                      <input
                        type="text"
                        value={otpUsername}
                        onChange={(e) => setOtpUsername(e.target.value)}
                        placeholder="@your_username"
                        className="w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 transition-all"
                      />
                      <p className="mt-1.5 text-[11px] text-[#93A29B]">Must have started @AegisFilterBot first</p>
                    </div>
                    <button
                      type="submit"
                      disabled={isLogin}
                      className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 disabled:opacity-50"
                      style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
                    >
                      {isLogin ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : <>Send Code <ArrowRight className="h-4 w-4" /></>}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleOtpVerify} className="space-y-4">
                    <p className="text-sm text-[#93A29B] text-center">
                      Code sent to <span className="text-white font-medium">@{otpUsername.replace(/^@+/, '')}</span> via @AegisFilterBot
                    </p>
                    <div>
                      <label className="text-xs font-semibold text-[#93A29B] mb-1.5 block">6-digit code</label>
                      <input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        maxLength={6}
                        className="w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-4 py-3 text-sm text-white text-center font-mono text-lg tracking-[0.5em] placeholder:text-slate-600 focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 transition-all"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isLogin}
                      className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 disabled:opacity-50"
                      style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
                    >
                      {isLogin ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying...</> : <>Verify & Sign In <ArrowRight className="h-4 w-4" /></>}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setOtpStep('request'); setOtpCode(''); setError('') }}
                      className="w-full text-center text-xs text-[#93A29B] hover:text-[#d4af37] transition-colors"
                    >
                      &larr; Use a different username
                    </button>
                  </form>
                )}

                <button
                  onClick={() => { setMode('main'); setError(''); setOtpStep('request') }}
                  className="mt-4 w-full text-center text-xs text-[#93A29B] hover:text-[#d4af37] transition-colors"
                >
                  &larr; Back to Telegram sign-in
                </button>
              </>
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
