import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import { useAuth } from '@/lib/auth'
import { Toaster } from '@/components/ui/toaster'
import { ErrorBoundary } from '@/components/ui/error-boundary'
import { PortalLayout } from '@/components/layout/PortalLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { OnboardingProvider } from '@/components/onboarding/OnboardingDialog'

// Lazy load portal pages for code splitting
const LandingPage = lazy(() => import('@/pages/public/LandingPage').then(m => ({ default: m.LandingPage })))
const LoginPage = lazy(() => import('@/pages/public/LoginPage').then(m => ({ default: m.LoginPage })))
const PricingPage = lazy(() => import('@/pages/public/PricingPage').then(m => ({ default: m.PricingPage })))
const CoursesPage = lazy(() => import('@/pages/public/CoursesPage').then(m => ({ default: m.CoursesPage })))
const DeskDashboard = lazy(() => import('@/pages/portal/DeskDashboard').then(m => ({ default: m.DeskDashboard })))
const SignalsPage = lazy(() => import('@/pages/portal/SignalsPage').then(m => ({ default: m.SignalsPage })))
const AutoTradePage = lazy(() => import('@/pages/portal/AutoTradePage').then(m => ({ default: m.AutoTradePage })))
const BillingPage = lazy(() => import('@/pages/portal/BillingPage').then(m => ({ default: m.BillingPage })))
const JournalPage = lazy(() => import('@/pages/portal/JournalPage').then(m => ({ default: m.JournalPage })))
const AcademyPage = lazy(() => import('@/pages/portal/AcademyPage').then(m => ({ default: m.AcademyPage })))
const CurriculumMap = lazy(() => import('@/pages/portal/CurriculumMap').then(m => ({ default: m.CurriculumMap })))
const LessonPlayer = lazy(() => import('@/pages/portal/LessonPlayer').then(m => ({ default: m.LessonPlayer })))
const AccountPage = lazy(() => import('@/pages/portal/AccountPage').then(m => ({ default: m.AccountPage })))
const ToolkitHub = lazy(() => import('@/pages/portal/ToolkitHub').then(m => ({ default: m.ToolkitHub })))
const AdminOverview = lazy(() => import('@/pages/admin/AdminOverview').then(m => ({ default: m.AdminOverview })))
const AdminCourses = lazy(() => import('@/pages/admin/AdminCourses').then(m => ({ default: m.AdminCourses })))
const AdminStudents = lazy(() => import('@/pages/admin/AdminStudents').then(m => ({ default: m.AdminStudents })))
const AdminGates = lazy(() => import('@/pages/admin/AdminGates').then(m => ({ default: m.AdminGates })))
const AdminAnalytics = lazy(() => import('@/pages/admin/AdminAnalytics').then(m => ({ default: m.AdminAnalytics })))

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return <LoadingScreen />
  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`
    return <Navigate to={`/login?${new URLSearchParams({ return_to: returnTo })}`} replace />
  }
  return <>{children}</>
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, isLoading } = useAuth()
  if (isLoading) return <LoadingScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  // Members must not reach the staff console; /me expresses staff as an 'admin' grant.
  if (!user?.isAdmin) return <Navigate to="/portal" replace />
  return <>{children}</>
}

function LoadingScreen() {
  return (
    <div className="flex h-screen w-screen items-center justify-center" style={{ background: 'radial-gradient(circle at 50% 0%, #0b1e14 0%, #060d0a 58%, #040907 100%)' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#d4af37]/30 bg-[#0B1C15] shadow-[0_0_24px_rgba(212,175,55,0.15)]">
          <svg className="h-8 w-8 text-[#d4af37]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <div className="h-8 w-8 rounded-full border-2 border-[#d4af37]/20 border-t-[#d4af37] animate-spin" />
        <p className="text-xs font-mono text-[#93A29B] tracking-wider">LOADING DESK</p>
      </div>
    </div>
  )
}

export function App() {
  const { hydrate } = useAuth()

  useEffect(() => { hydrate() }, [])

  return (
    <ErrorBoundary>
      <OnboardingProvider>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
        {/* Public pages */}
        <Route element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/courses" element={<CoursesPage />} />
        </Route>

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />

        {/* Member Portal */}
        <Route element={<ProtectedRoute><PortalLayout /></ProtectedRoute>}>
          <Route path="/portal" element={<DeskDashboard />} />
          <Route path="/portal/signals" element={<SignalsPage />} />
          <Route path="/portal/autotrade" element={<AutoTradePage />} />
          <Route path="/portal/billing" element={<BillingPage />} />
          <Route path="/portal/journal" element={<JournalPage />} />
          <Route path="/portal/academy" element={<AcademyPage />} />
          <Route path="/portal/toolkit" element={<ToolkitHub />} />
          <Route path="/portal/academy/curriculum" element={<CurriculumMap />} />
          <Route path="/portal/academy/lesson/:slug" element={<LessonPlayer />} />
          <Route path="/portal/account" element={<AccountPage />} />
        </Route>

        {/* Admin Portal */}
        <Route element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route path="/admin" element={<AdminOverview />} />
          <Route path="/admin/courses" element={<AdminCourses />} />
          <Route path="/admin/students" element={<AdminStudents />} />
          <Route path="/admin/gates" element={<AdminGates />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      </OnboardingProvider>
      <Toaster />
    </ErrorBoundary>
  )
}
