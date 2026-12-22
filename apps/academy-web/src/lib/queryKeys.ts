export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    user: () => [...queryKeys.auth.all, 'user'] as const,
    session: () => [...queryKeys.auth.all, 'session'] as const,
  },

  courses: {
    all: ['courses'] as const,
    lists: () => [...queryKeys.courses.all, 'list'] as const,
    list: (filters?: { status?: string }) => [...queryKeys.courses.lists(), filters] as const,
    details: () => [...queryKeys.courses.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.courses.details(), id] as const,
    bundle: (id: string) => [...queryKeys.courses.all, 'bundle', id] as const,
  },

  lessons: {
    all: ['lessons'] as const,
    detail: (id: string) => [...queryKeys.lessons.all, 'detail', id] as const,
    videoToken: (id: string) => [...queryKeys.lessons.all, 'video-token', id] as const,
  },

  progress: {
    all: ['progress'] as const,
    byCourse: (courseId: string) => [...queryKeys.progress.all, 'course', courseId] as const,
  },

  leaderboard: {
    all: ['leaderboard'] as const,
    discipline: () => [...queryKeys.leaderboard.all, 'discipline'] as const,
  },

  lms: {
    all: ['lms'] as const,
    catalog: () => [...queryKeys.lms.all, 'catalog'] as const,
    lessons: (category?: string) => [...queryKeys.lms.all, 'lessons', category ?? 'all'] as const,
    lesson: (key: string) => [...queryKeys.lms.all, 'lesson', key] as const,
  },

  admin: {
    all: ['admin'] as const,
    courses: () => [...queryKeys.admin.all, 'courses'] as const,
    students: () => [...queryKeys.admin.all, 'students'] as const,
    analytics: () => [...queryKeys.admin.all, 'analytics'] as const,
    gates: () => [...queryKeys.admin.all, 'gates'] as const,
  },
} as const
