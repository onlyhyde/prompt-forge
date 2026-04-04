import Link from 'next/link'
import { Lock, CheckCircle2, BookOpen, ChevronRight } from 'lucide-react'
import curriculumData from '@/data/curriculum.json'

type LevelStatus = 'completed' | 'available' | 'locked'

// In a real app this would come from a user session / database.
// For the static build we treat level 1 as available, all others locked.
function getLevelStatus(levelIndex: number): LevelStatus {
  if (levelIndex === 0) return 'available'
  return 'locked'
}

function LevelStatusIcon({ status }: { status: LevelStatus }) {
  if (status === 'completed') {
    return <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
  }
  if (status === 'locked') {
    return <Lock className="size-4 text-slate-600 shrink-0" aria-hidden="true" />
  }
  return <BookOpen className="size-5 shrink-0" aria-hidden="true" />
}

export default function LearnPage() {
  const { levels } = curriculumData

  const completedLevels = 0
  const totalLevels = levels.length
  const progressPercent = Math.round((completedLevels / totalLevels) * 100)

  return (
    <div className="p-6 md:p-8 space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">학습</h1>
        <p className="mt-1 text-sm text-slate-400">
          5단계 커리큘럼으로 프롬프트 엔지니어링을 마스터하세요.
        </p>
      </div>

      {/* Overall progress card */}
      <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-300">전체 진행률</span>
          <span className="text-sm font-semibold text-indigo-400">{progressPercent}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-700">
          <div
            className="h-2 rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="전체 학습 진행률"
          />
        </div>
        <p className="text-xs text-slate-500">
          {completedLevels} / {totalLevels} 레벨 완료
        </p>
      </div>

      {/* Level timeline */}
      <div className="relative">
        {/* Vertical connector line */}
        <div
          className="absolute left-[27px] top-10 bottom-10 w-px bg-slate-700/60 hidden md:block"
          aria-hidden="true"
        />

        <ol className="space-y-4" aria-label="학습 커리큘럼 레벨 목록">
          {levels.map((level, index) => {
            const status = getLevelStatus(index)
            const isLocked = status === 'locked'
            const isCompleted = status === 'completed'
            const lessonCount = level.lessons.length
            const completedLessons = 0

            return (
              <li key={level.id}>
                <div
                  className={[
                    'relative rounded-xl border p-5 transition-colors',
                    isLocked
                      ? 'border-slate-800 bg-slate-900/40 opacity-60'
                      : isCompleted
                      ? 'border-slate-700/50 bg-slate-800/60'
                      : 'border-slate-700/50 bg-slate-800/60 hover:border-slate-600/60',
                  ].join(' ')}
                >
                  <div className="flex items-start gap-4">
                    {/* Level circle */}
                    <div
                      className="relative z-10 flex items-center justify-center size-9 rounded-full shrink-0 text-sm font-bold text-white"
                      style={{ backgroundColor: isLocked ? undefined : level.color }}
                    >
                      {isLocked ? (
                        <span className="text-slate-600 bg-slate-800 flex items-center justify-center size-9 rounded-full text-sm font-bold">
                          {level.id}
                        </span>
                      ) : (
                        level.id
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2
                          className="text-sm font-semibold text-slate-100"
                          style={!isLocked ? { color: level.color } : undefined}
                        >
                          레벨 {level.id}: {level.title}
                        </h2>
                        <span
                          className="inline-flex items-center gap-1 text-xs"
                          style={!isLocked ? { color: level.color } : { color: '#64748B' }}
                        >
                          <LevelStatusIcon status={status} />
                          {status === 'completed' && '완료'}
                          {status === 'available' && '학습 가능'}
                          {status === 'locked' && '잠김'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                        {level.description}
                      </p>
                      <div className="mt-2 flex items-center gap-3 flex-wrap">
                        <span className="text-xs text-slate-500">
                          {lessonCount}개 레슨
                        </span>
                        {!isLocked && (
                          <span className="text-xs text-slate-500">
                            {completedLessons}/{lessonCount} 완료
                          </span>
                        )}
                      </div>

                      {/* Mini lesson progress bar */}
                      {!isLocked && (
                        <div className="mt-3 w-full h-1 rounded-full bg-slate-700">
                          <div
                            className="h-1 rounded-full transition-all"
                            style={{
                              width: `${Math.round((completedLessons / lessonCount) * 100)}%`,
                              backgroundColor: level.color,
                            }}
                            aria-hidden="true"
                          />
                        </div>
                      )}
                    </div>

                    {/* CTA */}
                    {!isLocked && (
                      <Link
                        href={`/learn/${level.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors shrink-0 text-white"
                        style={{ backgroundColor: level.color + '33', color: level.color }}
                        aria-label={`레벨 ${level.id} ${isCompleted ? '복습하기' : '시작하기'}`}
                      >
                        {isCompleted ? '복습하기' : '시작하기'}
                        <ChevronRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>

                  {/* Lesson preview chips */}
                  {!isLocked && (
                    <div className="mt-4 flex flex-wrap gap-1.5 pl-13">
                      {level.lessons.slice(0, 3).map((lesson) => (
                        <span
                          key={lesson.id}
                          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-slate-700/60 text-slate-400"
                        >
                          {lesson.title}
                        </span>
                      ))}
                      {level.lessons.length > 3 && (
                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-slate-700/60 text-slate-500">
                          +{level.lessons.length - 3}개 더
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
