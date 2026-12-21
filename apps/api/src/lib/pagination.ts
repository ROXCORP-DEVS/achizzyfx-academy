/**
 * Cursor-based pagination utility.
 *
 * Encodes cursors as base64(timestamp:id) for stable ordering.
 * Returns { data, nextCursor, hasMore } for infinite scroll on frontend.
 */

export interface PaginationParams {
  cursor?: string
  limit?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  nextCursor: string | null
  hasMore: boolean
}

const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

export function resolveLimit(raw?: number): number {
  const n = raw ?? DEFAULT_LIMIT
  return Math.min(Math.max(1, n), MAX_LIMIT)
}

export function encodeCursor(timestamp: string | Date, id: string): string {
  const ts = typeof timestamp === 'string' ? new Date(timestamp).getTime() : timestamp.getTime()
  return Buffer.from(`${ts}:${id}`).toString('base64')
}

export function decodeCursor(cursor: string): { timestamp: Date; id: string } | null {
  try {
    const decoded = Buffer.from(cursor, 'base64').toString('utf-8')
    const [tsStr, ...idParts] = decoded.split(':')
    const id = idParts.join(':')
    const ts = Number(tsStr)
    if (!Number.isFinite(ts) || !id) return null
    return { timestamp: new Date(ts), id }
  } catch {
    return null
  }
}
