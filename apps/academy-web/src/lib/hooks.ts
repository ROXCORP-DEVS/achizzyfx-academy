import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from './queryKeys'
import { api } from './api'

interface Course {
  id: string
  slug: string
  title: string
  subtitle: string
  description: string
  thumbnailUrl: string | null
  requiredTier: string
  difficulty: string
  orderIndex: number
  status: string
  version: number
}

interface LessonProgress {
  lessonId: string
  status: string
  scorePercent: number | null
  completedAt: string | null
}

interface CourseWithProgress extends Course {
  progress: LessonProgress[]
}

export function useCourses() {
  return useQuery({
    queryKey: queryKeys.courses.lists(),
    queryFn: async () => {
      const data = await api.get<{ courses: CourseWithProgress[] }>('/courses')
      return data.courses
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useCourseBundle(id: string) {
  return useQuery({
    queryKey: queryKeys.courses.bundle(id),
    queryFn: async () => {
      return api.get(`/courses/${id}/bundle`)
    },
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  })
}

export function useLeaderboard() {
  return useQuery({
    queryKey: queryKeys.leaderboard.discipline(),
    queryFn: async () => {
      const data = await api.get<{ leaderboard: Array<{ userId: string; fullName: string; disciplineScore: number; deskRank: string }> }>('/leaderboard/discipline')
      return data.leaderboard
    },
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  })
}

export function useVideoToken(lessonId: string) {
  return useQuery({
    queryKey: queryKeys.lessons.videoToken(lessonId),
    queryFn: async () => {
      const data = await api.get<{ token: string; expiresAt: string }>(`/lessons/${lessonId}/video-token`)
      return data
    },
    enabled: !!lessonId,
    staleTime: 10 * 60 * 1000,
  })
}

interface SyncPayload {
  progress_ops?: Array<{
    idempotency_key: string
    lesson_id: string
    status: string
    last_block_index?: number
    score_percent?: number
    discipline_bonus_xp?: number
    completed_at?: string
  }>
  checkpoint_ops?: Array<{
    idempotency_key: string
    module_id: string
    lesson_id: string
    attempt_number: number
    score_percent: number
    passed: boolean
    discipline_metrics_json?: Record<string, unknown>
    answers_json?: Record<string, unknown>
  }>
  journal_ops?: Array<{
    idempotency_key: string
    pair: string
    direction: 'BUY' | 'SELL'
    risk_percent?: number
    followed_plan?: boolean
    emotion_tag?: string
    r_multiple?: number
    notes?: string
    screenshot_url?: string
  }>
}

export function useSyncProgress() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SyncPayload) =>
      api.post('/progress/sync', payload),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.progress.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.all })
    },
  })
}

// ==================== ADMIN HOOKS ====================

export interface Student {
  id: string
  email: string
  fullName: string
  role: string
  tier: string
  ibVerified: boolean
  ib30dLots: string
  disciplineScore: string
  currentStreakDays: number
  totalXp: number
  createdAt: string
}

export function useStudents(filters?: { tier?: string; search?: string }) {
  return useQuery({
    queryKey: [...queryKeys.admin.students(), filters],
    queryFn: () => api.get<{ students: Student[] }>('/admin/students', filters as any),
    staleTime: 2 * 60 * 1000,
  })
}

export interface GateSubmission {
  id: string
  studentId: string
  studentName: string
  lessonId: string
  lessonTitle: string
  score: number
  status: string
  submittedAt: string
}

export function useGates(status?: string) {
  return useQuery({
    queryKey: [...queryKeys.admin.gates(), status],
    queryFn: () => api.get<{ gates: GateSubmission[] }>('/admin/gates', { status } as any),
    staleTime: 30 * 1000,
    refetchInterval: 15 * 1000,
  })
}

export function useApproveGate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (gateId: string) => api.post(`/admin/gates/${gateId}/approve`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.gates() })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.analytics() })
    },
  })
}

export function useRejectGate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ gateId, feedback }: { gateId: string; feedback: string }) =>
      api.post(`/admin/gates/${gateId}/reject`, { feedback }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.gates() })
    },
  })
}

export interface DashboardStats {
  totalStudents: number
  activeStudents: number
  totalCourses: number
  completedLessons: number
  avgDisciplineScore: number
}

export function useDashboardStats() {
  return useQuery({
    queryKey: [...queryKeys.admin.analytics(), 'stats'],
    queryFn: () => api.get<{ stats: DashboardStats }>('/admin/dashboard/stats'),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  })
}
