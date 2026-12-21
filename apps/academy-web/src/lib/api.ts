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

function getAuthHeaders(explicitToken?: string): Record<string, string> {
  const token = explicitToken || (() => {
    try { return localStorage.getItem('achizzyfx_academy_token') } catch { return null }
  })()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request<T>(path: string, options: RequestInit = {}, explicitToken?: string): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...getAuthHeaders(explicitToken),
    ...((options.headers as Record<string, string>) || {}),
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  if (res.status === 204) return undefined as T

  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(res.status, body.message || body.error?.message || `Request failed: ${res.status}`, body.error?.code || body.error)
  }
  return body
}

export const api = {
  get: <T>(path: string, params?: Record<string, string | undefined>, token?: string) => {
    const url = new URL(`${API_BASE}${path}`, window.location.origin)
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) url.searchParams.set(key, value)
      })
    }
    return request<T>(url.pathname + url.search, {}, token)
  },

  post: <T>(path: string, body?: unknown, token?: string) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }, token),

  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),

  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),

  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}

export type { ApiError }
