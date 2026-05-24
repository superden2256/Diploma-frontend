import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { createAttempt, submitAttempt, type AnswersMap } from '../api/attemptsService'
import { getTestDetails } from '../api/testsService'

function Spinner() {
  return (
    <div className="flex items-center justify-center py-10">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900" />
    </div>
  )
}

export default function ExamPlayer() {
  const { testId } = useParams<{ testId: string }>()
  const navigate = useNavigate()

  const resolvedTestId = testId ? decodeURIComponent(testId) : ''

  const testQuery = useQuery({
    queryKey: ['testDetails', resolvedTestId],
    queryFn: () => getTestDetails(resolvedTestId),
    enabled: Boolean(resolvedTestId),
  })

  const [attemptId, setAttemptId] = useState<string | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswersMap>({})

  const startAttemptMutation = useMutation({
    mutationFn: () => createAttempt(resolvedTestId),
    onSuccess: (attempt) => {
      setAttemptId(attempt.id)
      setQuestionIndex(0)
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : 'Failed to start attempt.'
      alert(message)
    },
  })

  const submitMutation = useMutation({
    mutationFn: () => {
      if (!attemptId) throw new Error('Attempt is not initialized.')
      return submitAttempt(attemptId, answers)
    },
    onSuccess: (result) => {
      if (!attemptId) return
      navigate(`/attempts/${encodeURIComponent(attemptId)}/result`, {
        state: { result },
        replace: true,
      })
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : 'Submission failed.'
      alert(message)
    },
  })

  const test = testQuery.data
  const totalQuestions = test?.questions?.length ?? 0
  const currentQuestion = test?.questions?.[questionIndex]

  const progressLabel = useMemo(() => {
    if (!totalQuestions) return 'Question 0 of 0'
    return `Question ${questionIndex + 1} of ${totalQuestions}`
  }, [questionIndex, totalQuestions])

  const progressPercent = useMemo(() => {
    if (!totalQuestions) return 0
    return Math.round(((questionIndex + 1) / totalQuestions) * 100)
  }, [questionIndex, totalQuestions])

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

      {testQuery.isLoading && <Spinner />}

      {testQuery.isError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
          <div className="text-sm font-medium text-rose-800">Failed to load exam</div>
          <div className="mt-1 text-sm text-rose-700">
            {testQuery.error instanceof Error
              ? testQuery.error.message
              : 'The backend may be down or unreachable.'}
          </div>
          <button
            type="button"
            className="mt-3 inline-flex items-center justify-center rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
            onClick={() => testQuery.refetch()}
          >
            Retry
          </button>
        </div>
      )}

      {testQuery.isSuccess && test && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="truncate text-lg font-semibold text-slate-900">{test.title}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  {test.category}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  {test.difficulty}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  {totalQuestions} questions
                </span>
              </div>
            </div>

            {!attemptId && (
              <button
                type="button"
                onClick={() => startAttemptMutation.mutate()}
                disabled={startAttemptMutation.isPending}
                className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {startAttemptMutation.isPending ? 'Starting…' : 'Start'}
              </button>
            )}
          </div>

          {attemptId && totalQuestions > 0 && currentQuestion && (
            <div className="mt-6 space-y-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-medium text-slate-700">{progressLabel}</div>
                  <div className="text-sm text-slate-600">{progressPercent}%</div>
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-slate-900"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="text-base font-semibold text-slate-900">{currentQuestion.text}</div>
                <div className="mt-4 space-y-2">
                  {currentQuestion.options.map((opt) => {
                    const checked = answers[currentQuestion.id] === opt.id
                    return (
                      <label
                        key={opt.id}
                        className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 hover:bg-slate-50"
                      >
                        <input
                          type="radio"
                          name={`q-${currentQuestion.id}`}
                          value={opt.id}
                          checked={checked}
                          onChange={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [currentQuestion.id]: opt.id,
                            }))
                          }
                          className="mt-1"
                        />
                        <div className="text-sm text-slate-900">{opt.text}</div>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setQuestionIndex((i) => Math.max(0, i - 1))}
                  disabled={questionIndex === 0 || submitMutation.isPending}
                  className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-50"
                >
                  Previous
                </button>

                {questionIndex < totalQuestions - 1 ? (
                  <button
                    type="button"
                    onClick={() => setQuestionIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                    disabled={submitMutation.isPending}
                    className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => submitMutation.mutate()}
                    disabled={submitMutation.isPending}
                    className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {submitMutation.isPending ? 'Submitting…' : 'Submit Exam'}
                  </button>
                )}
              </div>
            </div>
          )}

          {attemptId && totalQuestions === 0 && (
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              This test has no questions.
            </div>
          )}

          {!attemptId && (
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              Click <span className="font-medium">Start</span> to initialize an attempt.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
