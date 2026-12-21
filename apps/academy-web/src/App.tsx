import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { PortalLayout } from '@/components/layout/PortalLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { LandingPage } from '@/pages/public/LandingPage'
import { LoginPage } from '@/pages/public/LoginPage'
import { PricingPage } from '@/pages/public/PricingPage'
import { CoursesPage } from '@/pages/public/CoursesPage'
import { DeskDashboard } from '@/pages/portal/DeskDashboard'
import { SignalsPage } from '@/pages/portal/SignalsPage'
import { AutoTradePage } from '@/pages/portal/AutoTradePage'
import { BillingPage } from '@/pages/portal/BillingPage'
import { JournalPage } from '@/pages/portal/JournalPage'
import { AcademyPage } from '@/pages/portal/AcademyPage'
import { AccountPage } from '@/pages/portal/AccountPage'
import { AdminOverview } from '@/pages/admin/AdminOverview'
import { AdminCourses } from '@/pages/admin/AdminCourses'
import { AdminStudents } from '@/pages/admin/AdminStudents'
import { AdminGates } from '@/pages/admin/AdminGates'
import { AdminAnalytics } from '@/pages/admin/AdminAnalytics'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return <LoadingScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, isLoading } = useAuth()
  if (isLoading) return <LoadingScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />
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
  )
}
