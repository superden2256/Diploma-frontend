import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { getMyResults } from '../api/reportsService'

function formatDateTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString()
}

export default function HistoryPage() {
  const [page, setPage] = useState(0)
  const pageSize = 20

  const historyQuery = useQuery({
    queryKey: ['myResults', page, pageSize],
    queryFn: () => getMyResults({ page, size: pageSize, sortBy: 'finishedAt', direction: 'DESC' }),
    placeholderData: keepPreviousData,
  })

  const pageData = historyQuery.data
  const items = useMemo(() => pageData?.content ?? [], [pageData])
  const totalPages = pageData?.totalPages ?? 1
  const isLastPage = useMemo(() => {
    if (!pageData) return false
    return pageData.last || page >= Math.max(0, totalPages - 1)
  }, [page, pageData, totalPages])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">History</h1>
        <p className="mt-1 text-slate-600">Your completed tests and grading results.</p>
      </div>

      {historyQuery.isLoading && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
          Loading results...
        </div>
      )}

      {historyQuery.isError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
          <div className="text-sm font-medium text-rose-800">Failed to load history</div>
          <div className="mt-1 text-sm text-rose-700">
            {historyQuery.error instanceof Error ? historyQuery.error.message : 'Request failed.'}
          </div>
          <button
            type="button"
            className="mt-3 inline-flex items-center justify-center rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            onClick={() => historyQuery.refetch()}
          >
            Retry
          </button>
        </div>
      )}

      {historyQuery.isSuccess && items.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
          You have not completed any tests yet.
        </div>
      )}

      {historyQuery.isSuccess && items.length > 0 && (
        <>
          <div className="space-y-4">
            {items.map((result) => (
              <div key={result.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-base font-semibold text-slate-900">
                    {result.testTitle?.trim() || result.testId}
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {result.status}
                  </span>
                </div>

                <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                  <div>
                    <span className="font-medium text-slate-900">Score:</span>{' '}
                    {result.totalScore == null ? 'Awaiting manual grading' : result.totalScore}
                  </div>
                  <div>
                    <span className="font-medium text-slate-900">Finished:</span>{' '}
                    {formatDateTime(result.finishedAt)}
                  </div>
                  {result.finalGrade && (
                    <div>
                      <span className="font-medium text-slate-900">Final Grade:</span> {result.finalGrade}
                    </div>
                  )}
                </div>

                {result.teacherComment && (
                  <div className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-800">
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Teacher Comment
                    </div>
                    <div className="whitespace-pre-wrap break-words">{result.teacherComment}</div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-50"
            >
              Previous
            </button>

            <div className="text-sm text-slate-600">
              Page <span className="font-medium text-slate-900">{(pageData?.pageNumber ?? page) + 1}</span> of{' '}
              <span className="font-medium text-slate-900">{totalPages}</span>
              {historyQuery.isFetching && <span className="ml-2 text-slate-500">Loading...</span>}
            </div>

            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              disabled={isLastPage}
              className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}
