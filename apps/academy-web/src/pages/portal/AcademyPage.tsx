import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { BookOpen, CheckCircle2, Loader2, Play, Lock } from 'lucide-react'

type Category = {
  id: number
  name: string
  slug: string
  description: string | null
  lesson_count: number
}

type Lesson = {
  id: number
  slug: string
  title: string
  category_id: number
  estimated_minutes: number
  completed: boolean
}

export function AcademyPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState<number | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const [cats, less] = await Promise.all([
        api.get<{ categories: Category[] }>('/academy/categories'),
        api.get<{ lessons: Lesson[] }>('/academy/lessons'),
      ])
      setCategories(cats.categories || [])
      setLessons(less.lessons || [])
    } catch (err) {
      console.error('Failed to load academy:', err)
    } finally {
      setLoading(false)
    }
  }

  async function markComplete(lessonId: number) {
    try {
      await api.post(`/academy/lessons/${lessonId}/complete`)
      setLessons(prev => prev.map(l => l.id === lessonId ? { ...l, completed: true } : l))
    } catch (err) {
      console.error('Failed to mark complete:', err)
    }
  }

  const filteredLessons = activeCategory
    ? lessons.filter(l => l.category_id === activeCategory)
    : lessons

  const completedCount = lessons.filter(l => l.completed).length
  const progress = lessons.length > 0 ? (completedCount / lessons.length) * 100 : 0

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[#d4af37]" />
      </div>
    )
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-white">Academy</h1>
        <p className="text-sm text-[#93A29B] mt-1">Structured courses, interactive drills, and progress tracking.</p>
      </div>

      {/* Progress */}
      <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-4 md:p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-white">Overall Progress</span>
          <span className="text-xs text-[#93A29B]">{completedCount} / {lessons.length} lessons</span>
        </div>
        <div className="h-2 rounded-full bg-[#d4af37]/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #d4af37, #f0d98c)' }}
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
        <button
          onClick={() => setActiveCategory(null)}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors min-h-[40px] ${
            activeCategory === null ? 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30' : 'text-[#93A29B] border border-[#d4af37]/10 hover:text-white'
          }`}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors min-h-[40px] ${
              activeCategory === cat.id ? 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30' : 'text-[#93A29B] border border-[#d4af37]/10 hover:text-white'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Lessons */}
      <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 backdrop-blur-sm">
        {filteredLessons.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <BookOpen className="h-10 w-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-[#93A29B]">No lessons available yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#d4af37]/5">
            {filteredLessons.map((lesson) => (
              <div key={lesson.id} className="flex items-center gap-3 px-4 py-3.5">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg shrink-0 ${
                  lesson.completed ? 'bg-[#18b76b]/20 text-[#18b76b]' : 'bg-[#d4af37]/10 text-[#d4af37]'
                }`}>
                  {lesson.completed ? <CheckCircle2 className="h-5 w-5" /> : <Play className="h-4 w-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${lesson.completed ? 'text-[#93A29B] line-through' : 'text-white'}`}>
                    {lesson.title}
                  </p>
                  <p className="text-xs text-[#93A29B] mt-0.5">{lesson.estimated_minutes} min</p>
                </div>
                {!lesson.completed && (
                  <button
                    onClick={() => markComplete(lesson.id)}
                    className="rounded-lg border border-[#18b76b]/30 px-3 py-2 text-xs font-medium text-[#18b76b] hover:bg-[#18b76b]/10 active:bg-[#18b76b]/20 transition-colors shrink-0 min-h-[36px]"
                  >
                    <span className="hidden sm:inline">Complete</span>
                    <CheckCircle2 className="h-4 w-4 sm:hidden" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
