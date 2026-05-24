import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { getPendingManualChecks, gradeManualCheck } from '../api/reportsService'
import type { PendingManualCheck } from '../api/types'

type GradeDraft = {
  pointsAwarded: string
  teacherComment: string
}

function buildInitialDrafts(items: PendingManualCheck[]): Record<number, GradeDraft> {
  return items.reduce<Record<number, GradeDraft>>((acc, item) => {
    acc[item.id] = {
      pointsAwarded: item.pointsAwarded != null ? String(item.pointsAwarded) : '',
      teacherComment: '',
    }
    return acc
  }, {})
}

export default function TeacherManualChecksPage() {
  const [drafts, setDrafts] = useState<Record<number, GradeDraft>>({})
  const [errorById, setErrorById] = useState<Record<number, string | null>>({})
  const [successById, setSuccessById] = useState<Record<number, string | null>>({})
  const [submittingCheckId, setSubmittingCheckId] = useState<number | null>(null)

  const checksQuery = useQuery({
    queryKey: ['manualChecksPending'],
    queryFn: getPendingManualChecks,
  })

  useEffect(() => {
    if (!checksQuery.data) return
    setDrafts((prev) => {
      const next = { ...buildInitialDrafts(checksQuery.data) }
      for (const key of Object.keys(prev)) {
        const id = Number(key)
        if (next[id]) next[id] = prev[id]
      }
      return next
    })
  }, [checksQuery.data])

  const gradeMutation = useMutation({
    mutationFn: (payload: { checkId: number; pointsAwarded: number; teacherComment: string | null }) =>
      gradeManualCheck(payload.checkId, {
        pointsAwarded: payload.pointsAwarded,
        teacherComment: payload.teacherComment,
      }),
    onSuccess: (_, variables) => {
      const id = variables.checkId
      setSuccessById((prev) => ({ ...prev, [id]: 'Grade submitted.' }))
      setErrorById((prev) => ({ ...prev, [id]: null }))
      setSubmittingCheckId(null)
      void checksQuery.refetch()
    },
    onError: (err: unknown, variables) => {
      const id = variables.checkId
      const message = err instanceof Error ? err.message : 'Failed to submit grade.'
      setErrorById((prev) => ({ ...prev, [id]: message }))
      setSuccessById((prev) => ({ ...prev, [id]: null }))
      setSubmittingCheckId(null)
    },
  })

  const pendingChecks = useMemo(() => checksQuery.data ?? [], [checksQuery.data])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Manual Checks</h1>
        <p className="mt-1 text-slate-600">Grade pending manually checked answers.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        {checksQuery.isLoading && <div className="py-6 text-sm text-slate-600">Loading pending checks…</div>}

        {checksQuery.isError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
            <div className="text-sm font-medium text-rose-800">Failed to load pending checks</div>
            <div className="mt-1 text-sm text-rose-700">
              {checksQuery.error instanceof Error ? checksQuery.error.message : 'Request failed.'}
            </div>
            <button
              type="button"
              className="mt-3 inline-flex items-center justify-center rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
              onClick={() => checksQuery.refetch()}
            >
              Retry
            </button>
          </div>
        )}

        {checksQuery.isSuccess && pendingChecks.length === 0 && (
          <div className="py-6 text-sm text-slate-600">No pending manual checks.</div>
        )}

        {checksQuery.isSuccess && pendingChecks.length > 0 && (
          <div className="space-y-4">
            {pendingChecks.map((item) => {
              const draft = drafts[item.id] ?? { pointsAwarded: '', teacherComment: '' }
              const itemError = errorById[item.id]
              const itemSuccess = successById[item.id]

              return (
                <div key={item.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="grid gap-2 text-sm text-slate-700">
                    <div>
                      <span className="font-medium text-slate-900">Check ID:</span> {item.id}
                    </div>
                    <div>
                      <span className="font-medium text-slate-900">Result ID:</span> {item.resultId}
                    </div>
                    <div>
                      <span className="font-medium text-slate-900">Question ID:</span> {item.questionId}
                    </div>
                    <div>
                      <span className="font-medium text-slate-900">Current Points:</span>{' '}
                      {item.pointsAwarded == null ? '—' : item.pointsAwarded}
                    </div>
                  </div>

                  <div className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-800">
                    <div className="mb-1 font-medium text-slate-900">Student Answer</div>
                    <div className="whitespace-pre-wrap break-words">{item.studentAnswer || '—'}</div>
                  </div>

                  <div className="mt-4 grid gap-3">
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={draft.pointsAwarded}
                      onChange={(e) => {
                        const value = e.target.value
                        setDrafts((prev) => ({ ...prev, [item.id]: { ...draft, pointsAwarded: value } }))
                        setErrorById((prev) => ({ ...prev, [item.id]: null }))
                      }}
                      placeholder="Points awarded"
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                    />

                    <textarea
                      rows={3}
                      value={draft.teacherComment}
                      onChange={(e) => {
                        const value = e.target.value
                        setDrafts((prev) => ({ ...prev, [item.id]: { ...draft, teacherComment: value } }))
                      }}
                      placeholder="Teacher comment (optional)"
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                    />

                    {itemError && <div className="text-sm text-rose-700">{itemError}</div>}
                    {itemSuccess && <div className="text-sm text-emerald-700">{itemSuccess}</div>}

                    <button
                      type="button"
                      disabled={submittingCheckId === item.id}
                      onClick={() => {
                        const parsed = Number(draft.pointsAwarded)
                        if (!draft.pointsAwarded.trim()) {
                          setErrorById((prev) => ({ ...prev, [item.id]: 'Points awarded is required.' }))
                          return
                        }
                        if (Number.isNaN(parsed)) {
                          setErrorById((prev) => ({ ...prev, [item.id]: 'Points awarded must be a number.' }))
                          return
                        }
                        if (parsed < 0) {
                          setErrorById((prev) => ({ ...prev, [item.id]: 'Points awarded must be >= 0.' }))
                          return
                        }

                        setErrorById((prev) => ({ ...prev, [item.id]: null }))
                        setSuccessById((prev) => ({ ...prev, [item.id]: null }))
                        setSubmittingCheckId(item.id)
                        gradeMutation.mutate({
                          checkId: item.id,
                          pointsAwarded: parsed,
                          teacherComment: draft.teacherComment.trim() || null,
                        })
                      }}
                      className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                    >
                      {submittingCheckId === item.id ? 'Submitting…' : 'Submit grade'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
