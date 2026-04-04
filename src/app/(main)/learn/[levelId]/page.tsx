import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Clock, BookOpen, ChevronRight, Lock, CheckCircle2 } from 'lucide-react'
import curriculumData from '@/data/curriculum.json'

interface LevelPageProps {
  params: Promise<{ levelId: string }>
}

type LessonStatus = 'completed' | 'available' | 'locked'

function getLessonStatus(lessonIndex: number, levelIndex: number): LessonStatus {
  // In a real app this reads from user session / database.
  // Level 1, lesson 1 is always available as the starting point.
  if (levelIndex === 0 && lessonIndex === 0) return 'available'
  if (levelIndex === 0 && lessonIndex > 0) return 'available'
  return 'locked'
}

function LessonStatusBadge({ status }: { status: LessonStatus }) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
        <CheckCircle2 className="size-3" aria-hidden="true" />
        완료
      </span>
    )
  }
  if (status === 'locked') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-700/60 px-2 py-0.5 text-[11px] font-medium text-slate-500">
        <Lock className="size-3" aria-hidden="true" />
        잠김
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-400">
      <BookOpen className="size-3" aria-hidden="true" />
      학습 가능
    </span>
  )
}

export default async function LevelPage({ params }: LevelPageProps) {
  const { levelId } = await params
  const levelIdNum = parseInt(levelId, 10)

  if (isNaN(levelIdNum)) notFound()

  const level = curriculumData.levels.find((l) => l.id === levelIdNum)
  if (!level) notFound()

  const levelIndex = curriculumData.levels.indexOf(level)
  const prevLevel = levelIndex > 0 ? curriculumData.levels[levelIndex - 1] : null
  const nextLevel = levelIndex < curriculumData.levels.length - 1 ? curriculumData.levels[levelIndex + 1] : null

  const completedLessons = 0
  const totalLessons = level.lessons.length
  const progressPercent = Math.round((completedLessons / totalLessons) * 100)

  // Count how many exercises are across all lessons in this level
  const totalExercises = level.lessons.reduce((acc, lesson) => {
    return acc + lesson.content.sections.filter((s) => s.type === 'exercise').length
  }, 0)

  const totalQuizzes = level.lessons.reduce((acc, lesson) => {
    return acc + lesson.content.quiz.length
  }, 0)

  return (
    <div className="p-6 md:p-8 space-y-8">
      {/* Back navigation */}
      <Link
        href="/learn"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100 transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        커리큘럼으로
      </Link>

      {/* Level header */}
      <div
        className="rounded-xl border p-6 space-y-4"
        style={{ borderColor: level.color + '33', backgroundColor: level.color + '0D' }}
      >
        <div className="flex items-start gap-4">
          <div
            className="flex items-center justify-center size-12 rounded-xl text-lg font-bold text-white shrink-0"
            style={{ backgroundColor: level.color }}
            aria-label={`레벨 ${level.id}`}
          >
            {level.id}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: level.color }}>
              Level {level.id}
            </p>
            <h1
              className="text-xl font-bold mt-0.5"
              style={{ color: level.color }}
            >
              {level.title}
            </h1>
            <p className="mt-1 text-sm text-slate-400 leading-relaxed">
              {level.description}
            </p>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <BookOpen className="size-3.5" aria-hidden="true" />
            <span>{totalLessons}개 레슨</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="size-3.5 text-center font-bold" aria-hidden="true">✎</span>
            <span>{totalExercises}개 실습</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="size-3.5 text-center" aria-hidden="true">?</span>
            <span>{totalQuizzes}개 퀴즈</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">진행률</span>
            <span style={{ color: level.color }}>{progressPercent}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-700">
            <div
              className="h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%`, backgroundColor: level.color }}
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`레벨 ${level.id} 진행률`}
            />
          </div>
        </div>
      </div>

      {/* Lesson list */}
      <section aria-label="레슨 목록">
        <h2 className="text-base font-semibold text-slate-100 mb-4">레슨</h2>
        <ol className="space-y-3" aria-label={`레벨 ${level.id} 레슨 목록`}>
          {level.lessons.map((lesson, lessonIndex) => {
            const status = getLessonStatus(lessonIndex, levelIndex)
            const isLocked = status === 'locked'

            const exerciseCount = lesson.content.sections.filter(
              (s) => s.type === 'exercise'
            ).length
            const quizCount = lesson.content.quiz.length

            return (
              <li key={lesson.id}>
                {isLocked ? (
                  <div
                    className="flex items-start gap-4 rounded-xl border border-slate-800 bg-slate-900/40 p-4 opacity-60"
                    aria-label={`${lesson.title} - 잠김`}
                  >
                    <div className="flex items-center justify-center size-8 rounded-full border border-slate-700 bg-slate-800 text-xs font-bold text-slate-600 shrink-0">
                      {lessonIndex + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-slate-500">{lesson.title}</p>
                        <LessonStatusBadge status={status} />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{lesson.description}</p>
                    </div>
                    <Lock className="size-4 text-slate-700 shrink-0 mt-0.5" aria-hidden="true" />
                  </div>
                ) : (
                  <Link
                    href={`/learn/${level.id}/${lesson.id}`}
                    className="group flex items-start gap-4 rounded-xl border border-slate-700/50 bg-slate-800/60 p-4 hover:border-slate-600/60 transition-colors"
                    aria-label={`${lesson.title} 레슨 열기`}
                  >
                    <div
                      className="flex items-center justify-center size-8 rounded-full text-xs font-bold text-white shrink-0"
                      style={{
                        backgroundColor: status === 'completed' ? '#10B981' : level.color,
                      }}
                    >
                      {status === 'completed' ? (
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                      ) : (
                        lessonIndex + 1
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-slate-100 group-hover:text-white transition-colors">
                          {lesson.title}
                        </p>
                        <LessonStatusBadge status={status} />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">{lesson.description}</p>
                      <div className="mt-2 flex items-center gap-4 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                          <Clock className="size-3" aria-hidden="true" />
                          {lesson.duration}
                        </span>
                        {exerciseCount > 0 && (
                          <span className="text-[11px] text-slate-500">
                            실습 {exerciseCount}개
                          </span>
                        )}
                        {quizCount > 0 && (
                          <span className="text-[11px] text-slate-500">
                            퀴즈 {quizCount}개
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight
                      className="size-4 text-slate-600 group-hover:text-slate-300 transition-colors shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      {/* Level navigation */}
      <nav
        className="flex items-center justify-between pt-2 border-t border-slate-800"
        aria-label="레벨 이동"
      >
        {prevLevel ? (
          <Link
            href={`/learn/${prevLevel.id}`}
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100 transition-colors"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            이전: {prevLevel.title}
          </Link>
        ) : (
          <div />
        )}
        {nextLevel ? (
          <Link
            href={`/learn/${nextLevel.id}`}
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100 transition-colors"
          >
            다음: {nextLevel.title}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <div />
        )}
      </nav>
    </div>
  )
}
