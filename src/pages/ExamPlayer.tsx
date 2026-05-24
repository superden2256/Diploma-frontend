import { useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import {
  createAttempt,
  getAttemptQuestions,
  logAttemptActivity,
  submitAnswer,
  submitAttempt,
} from '../api/attemptsService'
import type { AttemptQuestion, SubmitAnswerRequest } from '../api/types'
import { getTestDetails } from '../api/testsService'

const ACTIVE_ATTEMPT_PREFIX = 'activeAttempt:'
const ACTIVE_ATTEMPT_ANSWERS_PREFIX = 'activeAttemptAnswers:'
const OPEN_ANSWER_DEBOUNCE_MS = 800

type StoredAttempt = {
  attemptId: string
  testId: string
  expiresAt: string
}

type AnswersMap = Record<string, string[]>

function Spinner() {
  return (
    <div className="flex items-center justify-center py-10">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900" />
    </div>
  )
}

function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export default function ExamPlayer() {
  const { testId } = useParams<{ testId: string }>()
  const navigate = useNavigate()

  const resolvedTestId = testId ? decodeURIComponent(testId) : ''

  const [attemptId, setAttemptId] = useState<string | null>(null)
  const [questions, setQuestions] = useState<AttemptQuestion[]>([])
  const [expiresAt, setExpiresAt] = useState<string | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswersMap>({})
  const [isInitializing, setIsInitializing] = useState(false)
  const [initError, setInitError] = useState<string | null>(null)
  const [answerError, setAnswerError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [autoSubmitError, setAutoSubmitError] = useState<string | null>(null)
  const [remainingMs, setRemainingMs] = useState(0)
  const [isExpired, setIsExpired] = useState(false)

  const submitInProgressRef = useRef(false)
  const wasSubmittedRef = useRef(false)
  const autoSubmittedRef = useRef(false)
  const openAnswerTimersRef = useRef<Record<string, number>>({})
  const lastSubmittedOpenAnswerRef = useRef<Record<string, string | undefined>>({})

  const testQuery = useQuery({
    queryKey: ['testDetails', resolvedTestId],
    queryFn: () => getTestDetails(resolvedTestId),
    enabled: Boolean(resolvedTestId),
  })

  const submitMutation = useMutation({
    mutationFn: (id: string) => submitAttempt(id),
    onSuccess: (result) => {
      wasSubmittedRef.current = true
      setSubmitError(null)
      if (resolvedTestId) {
        localStorage.removeItem(`${ACTIVE_ATTEMPT_PREFIX}${resolvedTestId}`)
      }
      localStorage.removeItem(`${ACTIVE_ATTEMPT_ANSWERS_PREFIX}${result.attemptId}`)
      navigate(`/attempts/${encodeURIComponent(result.attemptId)}/result`, {
        state: { result },
        replace: true,
      })
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : 'Submission failed.'
      setSubmitError(message)
      if (autoSubmittedRef.current) {
        setAutoSubmitError(message)
      }
    },
    onSettled: () => {
      submitInProgressRef.current = false
    },
  })

  const totalQuestions = questions.length
  const currentQuestion = questions[questionIndex]
  const hasActiveAttempt = Boolean(attemptId)
  const controlsDisabled = isExpired || submitMutation.isPending

  const progressLabel = useMemo(() => {
    if (!totalQuestions) return 'Question 0 of 0'
    return `Question ${questionIndex + 1} of ${totalQuestions}`
  }, [questionIndex, totalQuestions])

  const progressPercent = useMemo(() => {
    if (!totalQuestions) return 0
    return Math.round(((questionIndex + 1) / totalQuestions) * 100)
  }, [questionIndex, totalQuestions])

  function persistAnswersToLocalStorage(currentAttemptId: string, nextAnswers: AnswersMap) {
    localStorage.setItem(`${ACTIVE_ATTEMPT_ANSWERS_PREFIX}${currentAttemptId}`, JSON.stringify(nextAnswers))
  }

  async function persistChoiceAnswer(
    currentAttemptId: string,
    questionId: string,
    selectedOptionIds: string[],
  ): Promise<void> {
    if (selectedOptionIds.length === 0) return
    const payload: SubmitAnswerRequest = {
      questionId,
      selectedOptionIds,
    }
    await submitAnswer(currentAttemptId, payload)
  }

  async function persistOpenAnswer(currentAttemptId: string, questionId: string, value: string): Promise<void> {
    const previousSubmitted = lastSubmittedOpenAnswerRef.current[questionId]
    if (value === '' && previousSubmitted === '') return

    const payload: SubmitAnswerRequest = {
      questionId,
      selectedOptionIds: [value],
    }
    await submitAnswer(currentAttemptId, payload)
    lastSubmittedOpenAnswerRef.current[questionId] = value
  }

  async function submitCurrentAttempt(isAuto = false): Promise<void> {
    if (!attemptId || submitInProgressRef.current || wasSubmittedRef.current) return
    submitInProgressRef.current = true
    autoSubmittedRef.current = isAuto
    submitMutation.mutate(attemptId)
  }

  useEffect(() => {
    if (!expiresAt) {
      setRemainingMs(0)
      setIsExpired(false)
      return
    }

    const tick = () => {
      const ms = new Date(expiresAt).getTime() - Date.now()
      if (ms <= 0) {
        setRemainingMs(0)
        setIsExpired(true)
        return
      }
      setRemainingMs(ms)
      setIsExpired(false)
    }

    tick()
    const intervalId = window.setInterval(tick, 1000)
    return () => window.clearInterval(intervalId)
  }, [expiresAt])

  useEffect(() => {
    if (!isExpired || !attemptId || wasSubmittedRef.current) return
    void submitCurrentAttempt(true)
  }, [attemptId, isExpired])

  useEffect(() => {
    if (!attemptId) return

    const metadata = JSON.stringify({ source: 'ExamPlayer' })

    const sendActivity = (eventType: string) => {
      void logAttemptActivity(attemptId, {
        eventType,
        timestamp: new Date().toISOString(),
        metadata,
      }).catch(() => {
        // best effort only
      })
    }

    const onVisibility = () => {
      if (document.hidden) sendActivity('TAB_HIDDEN')
      else sendActivity('TAB_VISIBLE')
    }

    const onBlur = () => sendActivity('WINDOW_BLUR')
    const onFocus = () => sendActivity('WINDOW_FOCUS')

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', onBlur)
    window.addEventListener('focus', onFocus)

    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
    }
  }, [attemptId])

  useEffect(() => {
    Object.values(openAnswerTimersRef.current).forEach((timerId) => {
      window.clearTimeout(timerId)
    })
    openAnswerTimersRef.current = {}
  }, [attemptId])

  useEffect(() => {
    return () => {
      Object.values(openAnswerTimersRef.current).forEach((timerId) => {
        window.clearTimeout(timerId)
      })
    }
  }, [])

  useEffect(() => {
    if (!resolvedTestId) return

    let cancelled = false

    const initAttempt = async () => {
      setIsInitializing(true)
      setInitError(null)
      setAnswerError(null)
      setSubmitError(null)
      setAutoSubmitError(null)
      setQuestionIndex(0)
      setAnswers({})
      wasSubmittedRef.current = false
      autoSubmittedRef.current = false
      lastSubmittedOpenAnswerRef.current = {}

      const storageKey = `${ACTIVE_ATTEMPT_PREFIX}${resolvedTestId}`
      let activeAttemptId: string | null = null

      try {
        const raw = localStorage.getItem(storageKey)
        if (raw) {
          const parsed = JSON.parse(raw) as StoredAttempt
          if (
            parsed &&
            parsed.testId === resolvedTestId &&
            parsed.expiresAt &&
            new Date(parsed.expiresAt).getTime() > Date.now()
          ) {
            activeAttemptId = parsed.attemptId
          } else {
            localStorage.removeItem(storageKey)
          }
        }
      } catch {
        localStorage.removeItem(storageKey)
      }

      try {
        if (!activeAttemptId) {
          const created = await createAttempt(resolvedTestId)
          activeAttemptId = created.id
        }

        let attemptQuestions
        try {
          attemptQuestions = await getAttemptQuestions(activeAttemptId)
        } catch {
          const created = await createAttempt(resolvedTestId)
          activeAttemptId = created.id
          attemptQuestions = await getAttemptQuestions(activeAttemptId)
        }

        if (cancelled) return

        setAttemptId(activeAttemptId)
        setQuestions(attemptQuestions.questions)
        setExpiresAt(attemptQuestions.expiresAt)

        const toStore: StoredAttempt = {
          attemptId: activeAttemptId,
          testId: resolvedTestId,
          expiresAt: attemptQuestions.expiresAt,
        }
        localStorage.setItem(storageKey, JSON.stringify(toStore))

        const answersRaw = localStorage.getItem(`${ACTIVE_ATTEMPT_ANSWERS_PREFIX}${activeAttemptId}`)
        if (answersRaw) {
          try {
            const parsed = JSON.parse(answersRaw) as AnswersMap
            if (parsed && typeof parsed === 'object') {
              setAnswers(parsed)
            }
          } catch {
            localStorage.removeItem(`${ACTIVE_ATTEMPT_ANSWERS_PREFIX}${activeAttemptId}`)
          }
        }

        if (new Date(attemptQuestions.expiresAt).getTime() <= Date.now()) {
          setIsExpired(true)
        }
      } catch (err: unknown) {
        if (cancelled) return
        const message = err instanceof Error ? err.message : 'Failed to initialize attempt.'
        setInitError(message)
      } finally {
        if (!cancelled) {
          setIsInitializing(false)
        }
      }
    }

    void initAttempt()

    return () => {
      cancelled = true
    }
  }, [resolvedTestId])

  if (!resolvedTestId) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
        <div className="text-sm font-medium text-rose-800">Missing test id</div>
        <div className="mt-1 text-sm text-rose-700">Open an exam from the Dashboard.</div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Exam</h1>
        <p className="mt-1 text-slate-600">Start an attempt, answer questions, and submit.</p>
      </div>

      {isInitializing && <Spinner />}

      {initError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
          <div className="text-sm font-medium text-rose-800">Failed to initialize exam attempt</div>
          <div className="mt-1 text-sm text-rose-700">{initError}</div>
          <button
            type="button"
            className="mt-3 inline-flex items-center justify-center rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      )}

      {!isInitializing && !initError && hasActiveAttempt && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="truncate text-lg font-semibold text-slate-900">{testQuery.data?.title ?? 'Exam Attempt'}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{totalQuestions} questions</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">Time left: {formatRemaining(remainingMs)}</span>
                {isExpired && <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-700">Attempt expired</span>}
              </div>
            </div>
          </div>

          {answerError && <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{answerError}</div>}
          {submitError && <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{submitError}</div>}
          {autoSubmitError && <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">Auto-submit failed: {autoSubmitError}</div>}

          {totalQuestions > 0 && currentQuestion && (
            <div className="mt-6 space-y-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-medium text-slate-700">{progressLabel}</div>
                  <div className="text-sm text-slate-600">{progressPercent}%</div>
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-slate-900" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>

              <div>
                <div className="text-sm font-medium text-slate-500">{currentQuestion.title}</div>
                <div className="mt-1 text-base font-semibold text-slate-900">{currentQuestion.content}</div>

                {currentQuestion.type === 'CHOICE' ? (
                  <div className="mt-4 space-y-2">
                    {(currentQuestion.options ?? []).map((opt, index) => {
                      const optionValue = opt.id ?? String(index)
                      const selected = answers[currentQuestion.id] ?? []
                      const checked = selected.includes(optionValue)
                      return (
                        <label key={optionValue} className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 hover:bg-slate-50">
                          <input
                            type="checkbox"
                            value={optionValue}
                            checked={checked}
                            disabled={controlsDisabled}
                            onChange={(e) => {
                              if (!attemptId) return
                              setAnswerError(null)
                              const nextSelected = e.target.checked
                                ? [...selected, optionValue]
                                : selected.filter((id) => id !== optionValue)
                              const deduped = Array.from(new Set(nextSelected))
                              const nextAnswers = {
                                ...answers,
                                [currentQuestion.id]: deduped,
                              }
                              setAnswers(nextAnswers)
                              persistAnswersToLocalStorage(attemptId, nextAnswers)
                              void persistChoiceAnswer(attemptId, currentQuestion.id, deduped).catch((err: unknown) => {
                                const message = err instanceof Error ? err.message : 'Failed to save answer.'
                                setAnswerError(message)
                              })
                            }}
                            className="mt-1"
                          />
                          <div className="text-sm text-slate-900">{opt.text}</div>
                        </label>
                      )
                    })}
                  </div>
                ) : (
                  <div className="mt-4">
                    <textarea
                      rows={5}
                      value={(answers[currentQuestion.id] ?? [''])[0] ?? ''}
                      disabled={controlsDisabled}
                      onChange={(e) => {
                        if (!attemptId) return
                        const value = e.target.value
                        setAnswerError(null)

                        const nextAnswers = {
                          ...answers,
                          [currentQuestion.id]: [value],
                        }
                        setAnswers(nextAnswers)
                        persistAnswersToLocalStorage(attemptId, nextAnswers)

                        const existingTimer = openAnswerTimersRef.current[currentQuestion.id]
                        if (existingTimer) {
                          window.clearTimeout(existingTimer)
                        }

                        openAnswerTimersRef.current[currentQuestion.id] = window.setTimeout(() => {
                          void persistOpenAnswer(attemptId, currentQuestion.id, value).catch((err: unknown) => {
                            const message = err instanceof Error ? err.message : 'Failed to save answer.'
                            setAnswerError(message)
                          })
                        }, OPEN_ANSWER_DEBOUNCE_MS)
                      }}
                      placeholder="Type your answer"
                      className="w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-slate-900/10 focus:ring-2 disabled:opacity-60"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => setQuestionIndex((i) => Math.max(0, i - 1))} disabled={questionIndex === 0 || controlsDisabled} className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-50">Previous</button>

                {questionIndex < totalQuestions - 1 ? (
                  <button type="button" onClick={() => setQuestionIndex((i) => Math.min(totalQuestions - 1, i + 1))} disabled={controlsDisabled} className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">Next</button>
                ) : (
                  <button type="button" onClick={() => void submitCurrentAttempt(false)} disabled={controlsDisabled} className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50">{submitMutation.isPending ? 'Submitting…' : 'Submit Exam'}</button>
                )}
              </div>
            </div>
          )}

          {totalQuestions === 0 && <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">This test has no questions.</div>}
        </div>
      )}
    </div>
  )
}
