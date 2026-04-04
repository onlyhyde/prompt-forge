'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Lightbulb,
  BookOpen,
  Code2,
  PenSquare,
  Trophy,
} from 'lucide-react'
import curriculumData from '@/data/curriculum.json'

// ─── Types ────────────────────────────────────────────────────────────────────

interface TextSection {
  type: 'text'
  title: string
  body: string
}

interface ExampleSection {
  type: 'example'
  title: string
  bad: string
  good: string
}

interface ExerciseSection {
  type: 'exercise'
  title: string
  instruction: string
  starterPrompt: string
  hint: string
}

type ContentSection = TextSection | ExampleSection | ExerciseSection

interface QuizQuestion {
  question: string
  options: string[]
  correct: number
}

// ─── localStorage helpers ─────────────────────────────────────────────────────

const STORAGE_KEY = 'promptforge:lesson-progress'

interface LessonProgress {
  completed: boolean
  quizAnswers: Record<number, number>
  quizSubmitted: boolean
  exerciseValues: Record<number, string>
}

function loadProgress(lessonId: string): LessonProgress {
  if (typeof window === 'undefined') {
    return { completed: false, quizAnswers: {}, quizSubmitted: false, exerciseValues: {} }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { completed: false, quizAnswers: {}, quizSubmitted: false, exerciseValues: {} }
    const all = JSON.parse(raw) as Record<string, LessonProgress>
    return all[lessonId] ?? { completed: false, quizAnswers: {}, quizSubmitted: false, exerciseValues: {} }
  } catch {
    return { completed: false, quizAnswers: {}, quizSubmitted: false, exerciseValues: {} }
  }
}

function saveProgress(lessonId: string, data: LessonProgress) {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const all = raw ? (JSON.parse(raw) as Record<string, LessonProgress>) : {}
    all[lessonId] = data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  } catch {
    // silently ignore
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TextSectionCard({ section }: { section: TextSection }) {
  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-5 space-y-3">
      <div className="flex items-center gap-2">
        <BookOpen className="size-4 text-indigo-400 shrink-0" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-slate-100">{section.title}</h3>
      </div>
      <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
        {section.body}
      </div>
    </div>
  )
}

function ExampleSectionCard({ section }: { section: ExampleSection }) {
  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Code2 className="size-4 text-violet-400 shrink-0" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-slate-100">{section.title}</h3>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {/* Bad example */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <XCircle className="size-3.5 text-rose-400" aria-hidden="true" />
            <span className="text-xs font-medium text-rose-400">개선 전</span>
          </div>
          <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-3">
            <pre className="text-xs text-rose-300/80 whitespace-pre-wrap font-mono leading-relaxed break-words">
              {section.bad}
            </pre>
          </div>
        </div>

        {/* Good example */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5 text-emerald-400" aria-hidden="true" />
            <span className="text-xs font-medium text-emerald-400">개선 후</span>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
            <pre className="text-xs text-emerald-300/80 whitespace-pre-wrap font-mono leading-relaxed break-words">
              {section.good}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}

interface ExerciseSectionCardProps {
  section: ExerciseSection
  sectionIndex: number
  value: string
  onChange: (index: number, value: string) => void
}

function ExerciseSectionCard({
  section,
  sectionIndex,
  value,
  onChange,
}: ExerciseSectionCardProps) {
  const [showHint, setShowHint] = useState(false)

  return (
    <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <PenSquare className="size-4 text-amber-400 shrink-0" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-slate-100">{section.title}</h3>
      </div>

      <p className="text-sm text-slate-300 leading-relaxed">{section.instruction}</p>

      <div className="space-y-2">
        <label
          htmlFor={`exercise-${sectionIndex}`}
          className="text-xs font-medium text-slate-400"
        >
          프롬프트 편집기
        </label>
        <textarea
          id={`exercise-${sectionIndex}`}
          value={value}
          onChange={(e) => onChange(sectionIndex, e.target.value)}
          rows={8}
          spellCheck={false}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-3 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-500/50 transition-colors resize-y leading-relaxed"
          aria-label="프롬프트 편집 영역"
        />
      </div>

      <button
        type="button"
        onClick={() => setShowHint((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs text-amber-400/70 hover:text-amber-400 transition-colors"
        aria-expanded={showHint}
        aria-controls={`hint-${sectionIndex}`}
      >
        <Lightbulb className="size-3.5" aria-hidden="true" />
        {showHint ? '힌트 숨기기' : '힌트 보기'}
      </button>

      {showHint && (
        <div
          id={`hint-${sectionIndex}`}
          className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-300/80 leading-relaxed"
          role="note"
          aria-label="힌트"
        >
          {section.hint}
        </div>
      )}
    </div>
  )
}

interface QuizProps {
  questions: QuizQuestion[]
  answers: Record<number, number>
  submitted: boolean
  onSelect: (questionIndex: number, optionIndex: number) => void
  onSubmit: () => void
}

function QuizBlock({ questions, answers, submitted, onSelect, onSubmit }: QuizProps) {
  const allAnswered = questions.every((_, i) => answers[i] !== undefined)
  const correctCount = questions.filter((q, i) => answers[i] === q.correct).length
  const scorePercent = Math.round((correctCount / questions.length) * 100)
  const passed = scorePercent >= 60

  return (
    <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5 space-y-5">
      <div className="flex items-center gap-2">
        <Trophy className="size-4 text-indigo-400 shrink-0" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-slate-100">이해도 확인 퀴즈</h3>
      </div>

      <ol className="space-y-5" aria-label="퀴즈 문제 목록">
        {questions.map((q, qi) => {
          const selected = answers[qi]
          const isCorrect = submitted && selected === q.correct
          const isWrong = submitted && selected !== undefined && selected !== q.correct

          return (
            <li key={qi} className="space-y-3">
              <p className="text-sm font-medium text-slate-200">
                <span className="text-indigo-400 mr-1.5">Q{qi + 1}.</span>
                {q.question}
              </p>
              <ul className="space-y-2" role="group" aria-label={`질문 ${qi + 1} 보기`}>
                {q.options.map((opt, oi) => {
                  const isSelected = selected === oi
                  const isCorrectOpt = q.correct === oi

                  let optStyle =
                    'flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm cursor-pointer transition-colors'

                  if (submitted) {
                    if (isCorrectOpt) {
                      optStyle +=
                        ' border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    } else if (isSelected && !isCorrectOpt) {
                      optStyle += ' border-rose-500/40 bg-rose-500/10 text-rose-300'
                    } else {
                      optStyle +=
                        ' border-slate-700/50 bg-slate-800/40 text-slate-500 cursor-default'
                    }
                  } else if (isSelected) {
                    optStyle +=
                      ' border-indigo-500/50 bg-indigo-500/10 text-indigo-300'
                  } else {
                    optStyle +=
                      ' border-slate-700/50 bg-slate-800/40 text-slate-300 hover:border-slate-600 hover:bg-slate-800/60'
                  }

                  return (
                    <li key={oi}>
                      <button
                        type="button"
                        className={optStyle}
                        onClick={() => !submitted && onSelect(qi, oi)}
                        disabled={submitted}
                        aria-pressed={isSelected}
                        aria-label={`보기 ${oi + 1}: ${opt}${submitted && isCorrectOpt ? ' (정답)' : ''}${submitted && isSelected && !isCorrectOpt ? ' (오답)' : ''}`}
                      >
                        <span
                          className="flex items-center justify-center size-5 rounded-full border text-[10px] font-bold shrink-0 mt-0.5"
                          style={{
                            borderColor: submitted
                              ? isCorrectOpt
                                ? '#10B981'
                                : isSelected
                                ? '#F43F5E'
                                : '#334155'
                              : isSelected
                              ? '#6366F1'
                              : '#334155',
                            color: submitted
                              ? isCorrectOpt
                                ? '#10B981'
                                : isSelected
                                ? '#F43F5E'
                                : '#64748B'
                              : isSelected
                              ? '#6366F1'
                              : '#64748B',
                          }}
                          aria-hidden="true"
                        >
                          {String.fromCharCode(65 + oi)}
                        </span>
                        <span className="leading-relaxed text-left">{opt}</span>
                        {submitted && isCorrectOpt && (
                          <CheckCircle2
                            className="size-4 text-emerald-400 shrink-0 ml-auto mt-0.5"
                            aria-hidden="true"
                          />
                        )}
                        {submitted && isSelected && !isCorrectOpt && (
                          <XCircle
                            className="size-4 text-rose-400 shrink-0 ml-auto mt-0.5"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
              {submitted && isWrong && (
                <p className="text-xs text-emerald-400/80 pl-1" role="alert">
                  정답: {q.options[q.correct]}
                </p>
              )}
            </li>
          )
        })}
      </ol>

      {!submitted ? (
        <button
          type="button"
          onClick={onSubmit}
          disabled={!allAnswered}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="퀴즈 제출하기"
        >
          {allAnswered ? '퀴즈 제출하기' : `${Object.keys(answers).length} / ${questions.length} 답변 완료`}
        </button>
      ) : (
        <div
          className={[
            'rounded-lg border p-4 text-center space-y-1',
            passed
              ? 'border-emerald-500/30 bg-emerald-500/10'
              : 'border-rose-500/30 bg-rose-500/10',
          ].join(' ')}
          role="status"
          aria-live="polite"
          aria-label={`퀴즈 결과: ${correctCount}/${questions.length} 정답`}
        >
          <p
            className={`text-lg font-bold ${passed ? 'text-emerald-400' : 'text-rose-400'}`}
          >
            {scorePercent}점
          </p>
          <p className="text-sm text-slate-300">
            {correctCount}/{questions.length} 정답
            {passed ? ' — 훌륭합니다!' : ' — 내용을 다시 한 번 복습해보세요.'}
          </p>
        </div>
      )}
    </div>
  )
}

// ─── Main page component ──────────────────────────────────────────────────────

export default function LessonPage() {
  const params = useParams<{ levelId: string; lessonId: string }>()
  const router = useRouter()

  const levelIdNum = parseInt(params.levelId, 10)
  const lessonId = params.lessonId

  const level = curriculumData.levels.find((l) => l.id === levelIdNum)
  const lesson = level?.lessons.find((l) => l.id === lessonId)

  const [progress, setProgress] = useState<LessonProgress>(() =>
    loadProgress(lessonId)
  )

  // Hydrate exercise values from saved progress
  const [exerciseValues, setExerciseValues] = useState<Record<number, string>>({})

  useEffect(() => {
    const saved = loadProgress(lessonId)
    setProgress(saved)
    setExerciseValues(saved.exerciseValues ?? {})
  }, [lessonId])

  const persistProgress = useCallback(
    (update: Partial<LessonProgress>) => {
      setProgress((prev) => {
        const next = { ...prev, ...update }
        saveProgress(lessonId, next)
        return next
      })
    },
    [lessonId]
  )

  const handleExerciseChange = useCallback(
    (index: number, value: string) => {
      setExerciseValues((prev) => {
        const next = { ...prev, [index]: value }
        persistProgress({ exerciseValues: next })
        return next
      })
    },
    [persistProgress]
  )

  const handleQuizSelect = useCallback(
    (questionIndex: number, optionIndex: number) => {
      persistProgress({
        quizAnswers: { ...progress.quizAnswers, [questionIndex]: optionIndex },
      })
    },
    [progress.quizAnswers, persistProgress]
  )

  const handleQuizSubmit = useCallback(() => {
    const quiz = lesson?.content.quiz ?? []
    const allCorrect = quiz.every((q, i) => progress.quizAnswers[i] === q.correct)
    persistProgress({
      quizSubmitted: true,
      completed: allCorrect,
    })
  }, [lesson, progress.quizAnswers, persistProgress])

  if (!level || !lesson) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-slate-400 text-sm">레슨을 찾을 수 없습니다.</p>
        <Link href="/learn" className="text-indigo-400 text-sm hover:underline">
          커리큘럼으로 돌아가기
        </Link>
      </div>
    )
  }

  // Find next lesson
  const lessonIndex = level.lessons.indexOf(lesson)
  const nextLessonInLevel = level.lessons[lessonIndex + 1]
  const nextLevelData =
    !nextLessonInLevel && levelIdNum < curriculumData.levels.length
      ? curriculumData.levels.find((l) => l.id === levelIdNum + 1)
      : null

  const sections = lesson.content.sections as ContentSection[]
  const quiz = lesson.content.quiz as QuizQuestion[]

  // Initialise exercise textarea defaults from starter
  const getExerciseValue = (sectionIndex: number, section: ExerciseSection) => {
    if (exerciseValues[sectionIndex] !== undefined) return exerciseValues[sectionIndex]
    return section.starterPrompt
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-8">
      {/* Navigation breadcrumb */}
      <nav aria-label="이동 경로" className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
        <Link href="/learn" className="hover:text-slate-300 transition-colors">
          학습
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <Link
          href={`/learn/${level.id}`}
          className="hover:text-slate-300 transition-colors"
          style={{ color: level.color }}
        >
          레벨 {level.id}: {level.title}
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="text-slate-400 truncate max-w-[160px]">{lesson.title}</span>
      </nav>

      {/* Lesson header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: level.color + '22', color: level.color }}
          >
            레벨 {level.id} · {level.title}
          </span>
          {progress.completed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
              <CheckCircle2 className="size-3" aria-hidden="true" />
              완료
            </span>
          )}
        </div>
        <h1 className="text-xl font-bold text-slate-100">{lesson.title}</h1>
        <p className="text-sm text-slate-400">{lesson.description}</p>
        <p className="text-xs text-slate-500 flex items-center gap-1">
          <span aria-hidden="true">⏱</span>
          예상 소요 시간: {lesson.duration}
        </p>
      </div>

      {/* Content sections */}
      <div className="space-y-5">
        {sections.map((section, i) => {
          if (section.type === 'text') {
            return <TextSectionCard key={i} section={section} />
          }
          if (section.type === 'example') {
            return <ExampleSectionCard key={i} section={section} />
          }
          if (section.type === 'exercise') {
            return (
              <ExerciseSectionCard
                key={i}
                section={section}
                sectionIndex={i}
                value={getExerciseValue(i, section)}
                onChange={handleExerciseChange}
              />
            )
          }
          return null
        })}
      </div>

      {/* Quiz */}
      {quiz.length > 0 && (
        <QuizBlock
          questions={quiz}
          answers={progress.quizAnswers}
          submitted={progress.quizSubmitted}
          onSelect={handleQuizSelect}
          onSubmit={handleQuizSubmit}
        />
      )}

      {/* Next lesson navigation */}
      <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100 transition-colors"
          aria-label="이전 페이지로 돌아가기"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          뒤로
        </button>

        {nextLessonInLevel ? (
          <Link
            href={`/learn/${level.id}/${nextLessonInLevel.id}`}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
            style={{ backgroundColor: level.color }}
            aria-label={`다음 레슨: ${nextLessonInLevel.title}`}
          >
            다음 레슨
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : nextLevelData ? (
          <Link
            href={`/learn/${nextLevelData.id}`}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
            style={{ backgroundColor: nextLevelData.color }}
            aria-label={`다음 레벨: ${nextLevelData.title}`}
          >
            다음 레벨: {nextLevelData.title}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href="/learn"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
            aria-label="커리큘럼 완료 - 학습 홈으로"
          >
            <Trophy className="size-4" aria-hidden="true" />
            커리큘럼 완료!
          </Link>
        )}
      </div>
    </div>
  )
}
