const API_BASE = '/api'

// Telegram OIDC must run first-party on the auth API host: Telegram returns the
// browser to that host's /callback, so the state/PKCE cookies have to live there.
// Navigating through this app's own /api proxy would split them across hosts.
export const AUTH_API_ORIGIN = 'https://achizzyfx.com'

class ApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  }

  // Session identity lives entirely in the HttpOnly aegis_session cookie that the
  // auth host scopes to .achizzyfx.com; there is no bearer token to attach.
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  if (res.status === 204) return undefined as T

  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(res.status, body.message || body.error?.message || `Request failed: ${res.status}`, body.error?.code || body.error)
  }
  return body
}

export const api = {
  get: <T>(path: string, params?: Record<string, string | undefined>) => {
    // request() owns the API_BASE prefix, so only the query string is derived
    // from a parsed URL here. Returning url.pathname would double the prefix.
    const search = params
      ? (() => {
          const sp = new URLSearchParams()
          Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) sp.set(key, value)
          })
          return sp.toString()
        })()
      : ''
    return request<T>(path + (search ? `?${search}` : ''))
  },

  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),

  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),

  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),

  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}

export type { ApiError }

// ─── Academy LMS (this service's own API, proxied at /api/v1) ────────────────────

export type LmsMember = {
  full_name: string
  tier: string
  academy_active: boolean
  signed_in_via: 'web-session' | 'jwt'
}

export type LmsProgress = {
  total_lessons: number
  completed: number
  percent: number
  total_minutes: number
}

export type LmsCategory = {
  slug: string
  name: string
  description: string | null
  icon: string | null
  difficulty: string
  lesson_count: number
  completed_count: number
  total_minutes: number
}

export type LmsLessonRef = { id: string; slug: string; title: string }

export type LmsLessonSummary = {
  id: string
  slug: string
  title: string
  estimated_minutes: number
  xp_reward: number
  is_premium: boolean
  order_index: number
  locked: boolean
  category_slug: string
  category_name: string
  module_title: string
  summary: string | null
  completed: boolean
}

export type LmsLessonDetail = {
  id: string
  slug: string
  title: string
  estimated_minutes: number
  xp_reward: number
  is_premium: boolean
  locked: boolean
  completed: boolean
  category_slug: string
  category_name: string
  module_title: string
  position: number
  total_lessons: number
  prev: LmsLessonRef | null
  next: LmsLessonRef | null
}

export type LmsBlock = {
  block_type: string
  order_index: number
  locked: boolean
  data: Record<string, unknown> | null
  preview: { eyebrow: string | null; headline: string | null; prompt: string | null; title: string | null } | null
}

export type LmsCatalog = {
  member: LmsMember
  progress: LmsProgress
  categories: LmsCategory[]
  continue_lesson: (LmsLessonRef & {
    category_slug: string
    category_name: string
    estimated_minutes: number
    is_premium: boolean
    locked: boolean
  }) | null
}

export const lms = {
  catalog: () => api.get<LmsCatalog>('/v1/lms/catalog'),
  lessons: (category?: string) =>
    api.get<{ lessons: LmsLessonSummary[] }>('/v1/lms/lessons', category ? { category } : undefined),
  lesson: (key: string) => api.get<{ lesson: LmsLessonDetail; blocks: LmsBlock[] }>(`/v1/lms/lessons/${key}`),
  complete: (key: string) =>
    api.post<{ lesson_id: string; already_completed: boolean; xp_awarded: number; progress: LmsProgress }>(
      `/v1/lms/lessons/${key}/complete`,
    ),
}
