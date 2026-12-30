import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  Loader2,
  Lock,
  Shield,
  User,
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

const ACADEMY_HOME = '/portal/academy'
const OTP_LENGTH = 6
const RESEND_COOLDOWN_SECONDS = 30

type OnboardingStep = 'account' | 'verify'

interface OnboardingOptions {
  initialEmail?: string
  returnTo?: string
}

interface OnboardingContextValue {
  openOnboarding: (options?: OnboardingOptions) => void
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null)

export function useOnboarding(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext)
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider')
  return ctx
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<OnboardingOptions>({})

  const openOnboarding = useCallback((next: OnboardingOptions = {}) => {
    setOptions(next)
    setOpen(true)
  }, [])

  const value = useMemo<OnboardingContextValue>(() => ({ openOnboarding }), [openOnboarding])

  return (
    <OnboardingContext.Provider value={value}>
      {children}
      <OnboardingDialog open={open} onOpenChange={setOpen} options={options} />
    </OnboardingContext.Provider>
  )
}

/** Only ever bounce a member back into the portal — never to an absolute or foreign URL. */
function sanitizeReturnTo(returnTo?: string): string {
  return returnTo && /^\/(portal|onboarding)(\/|$)/.test(returnTo) ? returnTo : ACADEMY_HOME
}

function OtpInput({
  value,
  onChange,
  disabled = false,
}: {
  value: string
  onChange: (next: string) => void
  disabled?: boolean
}) {
  const inputs = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => value[i] ?? '')

  useEffect(() => {
    const firstEmpty = digits.findIndex((d) => !d)
    inputs.current[firstEmpty === -1 ? OTP_LENGTH - 1 : firstEmpty]?.focus()
  }, [])

  const handleChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '')
    if (!digit) {
      if (digits[index]) onChange([...digits.slice(0, index), ...digits.slice(index + 1)].join(''))
      return
    }
    const next = [...digits]
    if (digit.length > 1) {
      digit
        .slice(0, OTP_LENGTH - index)
        .split('')
        .forEach((char, offset) => {
          next[index + offset] = char
        })
      onChange(next.join(''))
      inputs.current[Math.min(index + digit.length, OTP_LENGTH - 1)]?.focus()
    } else {
      next[index] = digit
      onChange(next.join(''))
      if (index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault()
      onChange(digits.slice(0, index - 1).join(''))
      inputs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      inputs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      event.preventDefault()
      inputs.current[index + 1]?.focus()
    }
  }

  const handlePaste = (index: number, event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '')
    if (!pasted) return
    event.preventDefault()
    const next = [...digits]
    pasted
      .slice(0, OTP_LENGTH - index)
      .split('')
      .forEach((char, offset) => {
        next[index + offset] = char
      })
    onChange(next.join(''))
    inputs.current[Math.min(index + pasted.length, OTP_LENGTH - 1)]?.focus()
  }

  return (
    <div className="grid grid-cols-6 gap-2" role="group" aria-label="6-digit verification code">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputs.current[index] = el
          }}
          id={`onboarding-otp-${index}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digit}
          disabled={disabled}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={(e) => handlePaste(index, e)}
          onFocus={(e) => e.currentTarget.select()}
          className="h-12 w-full min-w-0 rounded-xl border border-[#d4af37]/20 bg-white/[0.04] text-center font-mono text-lg font-bold text-white caret-[#F0D98C] transition-all placeholder:text-[#5D6E66] focus:border-[#d4af37]/60 focus:bg-[#d4af37]/[0.06] focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30 disabled:opacity-60"
        />
      ))}
    </div>
  )
}

function OnboardingDialog({
  open,
  onOpenChange,
  options,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  options: OnboardingOptions
}) {
  const navigate = useNavigate()
  const { refresh } = useAuth()
  const contentRef = useRef<React.ComponentRef<typeof DialogContent>>(null)

  const [step, setStep] = useState<OnboardingStep>('account')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setStep('account')
    setFullName('')
    setEmail(options.initialEmail ?? '')
    setPassword('')
    setConfirmPassword('')
    setShowPassword(false)
    setCode('')
    setNotice('')
    setCooldown(0)
    setError('')
    setBusy(false)
  }, [open, options.initialEmail])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((s) => s - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  const normalizedEmail = email.trim().toLowerCase()
  const passwordLongEnough = password.length >= 8
  const passwordHasNumber = /\d/.test(password)
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    const name = fullName.trim()

    if (!name) setError('Enter your full name to continue.')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) setError('Enter a valid email address.')
    else if (!passwordLongEnough) setError('Password must be at least 8 characters.')
    else if (!passwordHasNumber) setError('Password must contain at least one number.')
    else if (password !== confirmPassword) setError('Passwords do not match.')
    else {
      setBusy(true)
      try {
        await api.post('/v1/auth/register', { email: normalizedEmail, password, fullName: name })
        setEmail(normalizedEmail)
        setStep('verify')
        setCode('')
        setNotice(`We sent a 6-digit verification code to ${normalizedEmail}.`)
        setCooldown(RESEND_COOLDOWN_SECONDS)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not create your account. Please try again.')
      } finally {
        setBusy(false)
      }
    }
  }

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    if (code.length !== OTP_LENGTH) {
      setError('Enter all 6 digits of the verification code.')
      return
    }
    setBusy(true)
    try {
      await api.post('/v1/auth/verify-email', { email: normalizedEmail, code })
      const user = await refresh()
      if (!user) throw new Error('Email verified, but we could not open your workspace. Try signing in.')
      onOpenChange(false)
      navigate(sanitizeReturnTo(options.returnTo), { replace: true })
    } catch (err) {
      const apiErr = err as { status?: number; message?: string }
      if (apiErr.status === 400) setCode('')
      setError(apiErr.message || 'Verification failed. Try again or resend a new code.')
    } finally {
      setBusy(false)
    }
  }

  const handleResend = async () => {
    setError('')
    if (cooldown > 0 || busy) return
    setBusy(true)
    try {
      const res = await api.post<{ message?: string }>('/v1/auth/resend-verification', {
        email: normalizedEmail,
      })
      setNotice(res.message || `A new code has been sent to ${normalizedEmail}.`)
      setCooldown(RESEND_COOLDOWN_SECONDS)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend the code. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-[#d4af37]/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-[#5D6E66] transition-all focus:border-[#d4af37]/50 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30 disabled:opacity-60'
  const submitClass =
    'group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(212,175,55,0.28)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none'
  const submitStyle = { background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' } as const

  const STEPS = [
    {
      number: '01',
      title: 'Create your profile',
      detail: 'Name, email and a secure password',
      state: step === 'account' ? ('active' as const) : ('done' as const),
    },
    {
      number: '02',
      title: 'Verify your email',
      detail: 'Confirm the 6-digit code',
      state: step === 'verify' ? ('active' as const) : ('upcoming' as const),
    },
    {
      number: '03',
      title: 'Enter your workspace',
      detail: 'Continue into the Academy portal',
      state: 'upcoming' as const,
    },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        className="w-[calc(100vw-1.5rem)] max-w-[940px] max-h-[92vh] overflow-y-auto rounded-3xl border border-[#d4af37]/20 bg-[#07130D] p-0 shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          contentRef.current?.querySelector('input')?.focus()
        }}
      >
        <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          {/* ── Context panel ───────────────────────────────────────────────── */}
          <aside className="relative hidden min-h-[640px] flex-col justify-between overflow-hidden border-r border-[#d4af37]/15 bg-[#06110C] p-8 lg:flex xl:p-10">
            <div className="absolute inset-0 bg-grid bg-grid-mask opacity-60" aria-hidden="true" />
            <div
              className="absolute -left-20 top-8 h-64 w-64 rounded-full blur-3xl"
              style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.2) 0%, transparent 70%)' }}
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-16 -right-16 h-72 w-72 rounded-full blur-3xl"
              style={{ background: 'radial-gradient(circle, rgba(24,183,107,0.16) 0%, transparent 70%)' }}
              aria-hidden="true"
            />

            <div className="relative">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d4af37]/25 bg-[#d4af37]/10 shadow-[0_0_24px_rgba(212,175,55,0.14)]">
                  <img src="/brand/achizzyfx-academy-mark.png" alt="" className="h-8 w-8 object-contain" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight text-white">
                    Achizzy<span className="text-[#d4af37]">FX</span>
                  </p>
                  <p className="text-[10px] font-mono tracking-[0.16em] text-[#93A29B]">ACADEMY ONBOARDING</p>
                </div>
              </div>

              <div className="mt-12">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/20 bg-[#d4af37]/[0.08] px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#F0D98C]">
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  RISK-FIRST LEARNING
                </span>
                <h2 className="mt-5 max-w-[16ch] text-3xl font-extrabold leading-[1.1] tracking-tight text-white">
                  Enter the desk with <span className="text-[#F0D98C]">clarity.</span>
                </h2>
                <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-[#93A29B]">
                  Set up your Academy profile, verify your email, and step into your structured learning workspace.
                </p>
              </div>

              <ol className="mt-10 space-y-4">
                {STEPS.map((entry) => (
                  <li key={entry.number} className="flex items-start gap-3">
                    <span
                      className={cn(
                        'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold font-mono transition-colors',
                        entry.state === 'active' &&
                          'border-[#d4af37]/60 bg-[#d4af37]/15 text-[#F0D98C] shadow-[0_0_16px_rgba(212,175,55,0.15)]',
                        entry.state === 'done' && 'border-[#18b76b]/50 bg-[#18b76b]/15 text-[#34d399]',
                        entry.state === 'upcoming' && 'border-white/10 bg-white/[0.03] text-[#6F8178]',
                      )}
                    >
                      {entry.state === 'done' ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        entry.number
                      )}
                    </span>
                    <div>
                      <p className={cn('text-sm font-semibold', entry.state === 'upcoming' ? 'text-[#93A29B]' : 'text-white')}>
                        {entry.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6F8178]">{entry.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="relative mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] text-[#F0D98C]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                ACADEMY ACCESS
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#93A29B]">
                Academy access is activated after enrolment. Your verified account is where your progress and
                certificates live.
              </p>
            </div>
          </aside>

          {/* ── Form panel ──────────────────────────────────────────────────── */}
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent"
              aria-hidden="true"
            />

            <div className="mb-7 flex items-center justify-between gap-4 pr-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/20 bg-[#d4af37]/[0.08] px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#F0D98C]">
                {step === 'account' ? 'STEP 1 OF 2' : 'STEP 2 OF 2'}
              </span>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-1.5 w-9 rounded-full bg-[#d4af37] transition-colors" />
                <span
                  className={cn('h-1.5 w-9 rounded-full transition-colors', step === 'verify' ? 'bg-[#d4af37]' : 'bg-white/10')}
                />
              </div>
            </div>

            <DialogTitle className="text-2xl font-extrabold tracking-tight text-white sm:text-[1.75rem]">
              {step === 'account' ? 'Create your account' : 'Verify your email'}
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-relaxed text-[#93A29B]">
              {step === 'account' ? (
                'Start your Academy onboarding with your details below.'
              ) : (
                <>
                  Enter the 6-digit code we sent to <span className="font-semibold text-white">{normalizedEmail || 'your email'}</span>.
                  The code expires in 10 minutes.
                </>
              )}
            </DialogDescription>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/10 px-3.5 py-3 text-sm text-[#FF9AA6]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {step === 'account' ? (
              <form onSubmit={handleRegister} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="onboarding-full-name" className="mb-1.5 block text-xs font-semibold text-[#CFD9D4]">
                    Full name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A29B]" aria-hidden="true" />
                    <input
                      id="onboarding-full-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      autoComplete="name"
                      className={cn(inputClass, 'pl-10')}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="onboarding-email" className="mb-1.5 block text-xs font-semibold text-[#CFD9D4]">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A29B]" aria-hidden="true" />
                    <input
                      id="onboarding-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className={cn(inputClass, 'pl-10')}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="onboarding-password" className="mb-1.5 block text-xs font-semibold text-[#CFD9D4]">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A29B]" aria-hidden="true" />
                    <input
                      id="onboarding-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="8+ characters, including a number"
                      autoComplete="new-password"
                      className={cn(inputClass, 'pl-10 pr-11')}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#93A29B] transition-colors hover:text-white focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                    <span className={cn('inline-flex items-center gap-1', passwordLongEnough ? 'text-[#34d399]' : 'text-[#6F8178]')}>
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />8+ characters
                    </span>
                    <span className={cn('inline-flex items-center gap-1', passwordHasNumber ? 'text-[#34d399]' : 'text-[#6F8178]')}>
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />Contains a number
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="onboarding-confirm-password" className="mb-1.5 block text-xs font-semibold text-[#CFD9D4]">
                    Confirm password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A29B]" aria-hidden="true" />
                    <input
                      id="onboarding-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat your password"
                      autoComplete="new-password"
                      className={cn(inputClass, 'pl-10')}
                      required
                    />
                  </div>
                  {confirmPassword.length > 0 && (
                    <p className={cn('mt-1.5 text-[11px]', passwordsMatch ? 'text-[#34d399]' : 'text-[#FF9AA6]')}>
                      {passwordsMatch ? 'Passwords match' : 'Passwords do not match yet'}
                    </p>
                  )}
                </div>

                <button type="submit" disabled={busy} className={submitClass} style={submitStyle}>
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account &amp; continue
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerify} className="mt-6 space-y-4">
                {notice && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl border border-[#18b76b]/25 bg-[#18b76b]/10 px-3.5 py-3 text-sm text-[#8CE3B5]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{notice}</span>
                  </div>
                )}

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor="onboarding-otp-0" className="text-xs font-semibold text-[#CFD9D4]">Verification code</label>
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={busy || cooldown > 0}
                      className="min-h-[32px] text-xs font-semibold text-[#F0D98C] transition-colors hover:text-white hover:underline disabled:cursor-not-allowed disabled:text-[#6F8178] disabled:no-underline"
                    >
                      {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend verification code'}
                    </button>
                  </div>
                  <OtpInput value={code} onChange={setCode} disabled={busy} />
                </div>

                <button type="submit" disabled={busy} className={submitClass} style={submitStyle}>
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Verifying email...
                    </>
                  ) : (
                    <>
                      Verify &amp; enter Academy
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </>
                  )}
                </button>

                <p className="text-center text-xs leading-relaxed text-[#93A29B]">
                  Check your spam or promotions folder if the code does not arrive within a minute.
                </p>
              </form>
            )}

            <div className="mt-7 border-t border-white/10 pt-5">
              {step === 'account' ? (
                <>
                  <p className="text-center text-xs text-[#93A29B]">
                    Already have an account?{' '}
                    <Link
                      to="/login"
                      onClick={() => onOpenChange(false)}
                      className="font-semibold text-[#F0D98C] transition-colors hover:text-white hover:underline"
                    >
                      Sign in
                    </Link>
                  </p>
                  <p className="mt-3 text-center text-[11px] leading-relaxed text-[#6F8178]">
                    By creating an account you acknowledge that trading involves risk and that Academy access is
                    activated after enrolment.
                  </p>
                </>
              ) : (
                <p className="text-center text-xs text-[#93A29B]">
                  Already verified?{' '}
                  <Link
                    to="/login"
                    onClick={() => onOpenChange(false)}
                    className="font-semibold text-[#F0D98C] transition-colors hover:text-white hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
