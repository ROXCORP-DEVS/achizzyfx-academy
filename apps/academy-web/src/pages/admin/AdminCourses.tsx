import { useState, useEffect } from 'react'
import { BookOpen, Plus, Layers, ChevronRight, Eye, Edit3, Trash2, RefreshCw } from 'lucide-react'
import { api } from '@/lib/api'

type Course = {
  id: string
  slug: string
  title: string
  subtitle?: string | null
  description?: string | null
  requiredTier: string
  difficulty: string
  status: string
  version: number
  modules?: number
  lessons?: number
}

const BLOCK_TYPES = [
  { type: 'micro_concept', label: 'Concept', icon: Layers },
  { type: 'setup_swipe', label: 'Aegis Drill', icon: Layers },
  { type: 'slider_risk_lab', label: 'Risk Lab', icon: Layers },
  { type: 'candle_replay', label: 'Replay', icon: Layers },
  { type: 'news_shock', label: 'Macro', icon: Layers },
  { type: 'checkpoint_quiz', label: 'Quiz', icon: Layers },
  { type: 'micro_video', label: 'Video', icon: Layers },
]

export function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)
  const [showBuilder, setShowBuilder] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function loadCourses() {
      try {
        setLoading(true)
        const data = await api.get<{ courses: Course[] }>('/v1/admin/courses')
        if (!cancelled) {
          setCourses(data.courses)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load courses')
          setCourses([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadCourses()
    return () => { cancelled = true }
  }, [])

  const refresh = () => {
    setLoading(true)
    api.get<{ courses: Course[] }>('/v1/admin/courses')
      .then(data => { setCourses(data.courses); setError(null) })
      .catch(err => { setError(err instanceof Error ? err.message : 'Failed to load courses') })
      .finally(() => setLoading(false))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Course Builder</h1>
          <p className="text-sm text-[#93A29B]">Create and manage courses, modules, lessons, and interactive blocks</p>
        </div>
        <div className="flex items-center gap-2">
          {error && (
            <button onClick={refresh} className="flex items-center gap-1 rounded-lg border border-[#d4af37]/20 px-3 py-1.5 text-xs text-[#CFD9D4] hover:bg-[#d4af37]/10 hover:text-[#D4AF37] transition-colors">
              <RefreshCw className="h-3 w-3" /> Retry
            </button>
          )}
          <button className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]" style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}>
            <Plus className="h-4 w-4" /> New Course
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex h-[400px] items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-8 w-8 rounded-full border-2 border-[#d4af37]/20 border-t-[#d4af37] animate-spin" />
            <p className="text-xs font-mono text-[#93A29B] tracking-wider">LOADING COURSES</p>
          </div>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm text-center">
          <p className="text-sm text-[#93A29B]">{error}</p>
        </div>
      ) : !showBuilder ? (
        /* Course List */
        <div className="space-y-3">
          {courses.length === 0 ? (
            <div className="rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-6 backdrop-blur-sm text-center">
              <p className="text-sm text-[#93A29B]">No courses yet. Create your first course.</p>
            </div>
          ) : (
            courses.map((course) => (
              <div key={course.id} className="rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm hover:border-[#d4af37]/25 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d4af37]/10 border border-[#d4af37]/20">
                    <BookOpen className="h-5 w-5 text-[#D4AF37]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white truncate">{course.title}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        course.status === 'PUBLISHED' ? 'bg-[#18B76B]/15 text-[#18B76B]' : 'bg-[#D4AF37]/15 text-[#D4AF37]'
                      }`}>{course.status}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-[#93A29B] mt-1">
                      <span>{course.modules ?? 0} modules</span>
                      <span>{course.lessons ?? 0} lessons</span>
                      <span>v{course.version}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        course.requiredTier === 'ELITE_DESK' ? 'bg-[#F0D98C]/15 text-[#F0D98C]' :
                        course.requiredTier === 'IB_PRO' ? 'bg-[#D4AF37]/15 text-[#D4AF37]' :
                        'bg-[#18B76B]/15 text-[#18B76B]'
                      }`}>{course.requiredTier.replace(/_/g, ' ')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setSelectedCourse(course.id); setShowBuilder(true) }} className="flex items-center gap-1 rounded-lg border border-[#d4af37]/20 px-3 py-1.5 text-xs text-[#CFD9D4] hover:bg-[#d4af37]/10 hover:text-[#D4AF37] transition-colors">
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    <button className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A29B] hover:bg-white/[0.04] hover:text-white transition-colors">
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Builder View */
        <div className="flex gap-4 h-[calc(100vh-12rem)]">
          {/* Left: Curriculum Tree */}
          <div className="w-72 shrink-0 rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-4 backdrop-blur-sm overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-[#D4AF37] tracking-wider">CURRICULUM</span>
              <button className="text-[10px] text-[#93A29B] hover:text-[#D4AF37]">+ Module</button>
            </div>

            <div className="space-y-2">
              <div className="rounded-lg border border-[#d4af37]/15 bg-[#d4af37]/5 p-2.5">
                <div className="text-xs font-bold text-white">Module 1: Lot Sizing & Risk</div>
                <div className="mt-1 text-[10px] text-[#93A29B]">2 lessons</div>
                <div className="mt-2 space-y-1 ml-2">
                  <div className="flex items-center gap-2 rounded bg-[#d4af37]/10 px-2 py-1 text-[10px] text-[#D4AF37]">
                    <ChevronRight className="h-3 w-3" /> 1.1 Why 0.10 Lots Kill $50
                  </div>
                  <div className="flex items-center gap-2 rounded px-2 py-1 text-[10px] text-[#93A29B] hover:bg-white/[0.02]">
                    <ChevronRight className="h-3 w-3" /> 1.2 Aegis Trap ID
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[#d4af37]/5 p-2.5 opacity-60">
                <div className="text-xs font-bold text-[#93A29B]">Module 2: Macro Shock</div>
                <div className="mt-1 text-[10px] text-[#93A29B]">2 lessons</div>
              </div>

              <div className="rounded-lg border border-[#d4af37]/5 p-2.5 opacity-60">
                <div className="flex items-center gap-1 text-xs font-bold text-[#93A29B]">
                  <Layers className="h-3 w-3 text-[#D4AF37]" /> Module 3: Checkpoint
                </div>
                <div className="mt-1 text-[10px] text-[#93A29B]">1 lesson (gate)</div>
              </div>
            </div>
          </div>

          {/* Center: Block Editor */}
          <div className="flex-1 rounded-xl border border-[#d4af37]/10 bg-[rgba(11,28,21,0.85)] p-5 backdrop-blur-sm overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[10px] font-mono text-[#D4AF37] tracking-wider">BLOCK TYPE: MICRO_CONCEPT</span>
                <h3 className="text-sm font-bold text-white">Configure Block Properties</h3>
              </div>
              <button onClick={() => setShowBuilder(false)} className="text-xs text-[#93A29B] hover:text-white">Back to list</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#93A29B]">Eyebrow Label</label>
                <input type="text" defaultValue="SMALL ACCOUNT SURVIVAL" className="mt-1 w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-3 py-2.5 text-xs text-white focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#93A29B]">Headline</label>
                <input type="text" defaultValue="Why 0.10 Lots on Gold Kills a $50 Account" className="mt-1 w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-3 py-2.5 text-xs text-white focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#93A29B]">Body Markdown</label>
                <textarea rows={3} defaultValue="Spot Gold (XAU/USD) moves $10 per pip on 1.00 standard lot..." className="mt-1 w-full rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-3 py-2.5 text-xs text-white focus:border-[#d4af37]/30 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 resize-none" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#D4AF37]">Key Rule Callout</label>
                <input type="text" defaultValue="Rule #1: On accounts under $100, strictly stick to 0.01 micro lots!" className="mt-1 w-full rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/5 px-3 py-2.5 text-xs text-[#D4AF37] focus:border-[#d4af37]/50 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40" />
              </div>

              <div className="pt-2">
                <span className="text-[10px] font-bold text-[#93A29B] tracking-wider mb-2 block">+ ADD BLOCK</span>
                <div className="grid grid-cols-4 gap-2">
                  {BLOCK_TYPES.map((bt) => (
                    <button key={bt.type} className="flex items-center gap-1.5 rounded-lg bg-[#12291F] p-2 text-[10px] text-[#93A29B] hover:bg-[#d4af37]/10 hover:text-[#D4AF37] transition-colors">
                      <bt.icon className="h-3 w-3" /> {bt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
