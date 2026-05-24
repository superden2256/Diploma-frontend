import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getTests } from '../api/testsService'

function Spinner() {
  return (
    <div className="flex items-center justify-center py-10">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900" />
    </div>
  )
}

export default function Dashboard() {
  const testsQuery = useQuery({
    queryKey: ['tests', 0, 10],
    queryFn: () => getTests({ page: 0, size: 10 }),
  })

  const pageData = testsQuery.data

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Test Catalog</h1>
        <p className="mt-1 text-slate-600">Browse available exams and start an attempt.</p>
      </div>

      {testsQuery.isLoading && <Spinner />}

      {testsQuery.isError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
          <div className="text-sm font-medium text-rose-800">Failed to load tests</div>
          <div className="mt-1 text-sm text-rose-700">
            {testsQuery.error instanceof Error
              ? testsQuery.error.message
              : 'The backend may be down or unreachable.'}
          </div>
          <button
            type="button"
            className="mt-3 inline-flex items-center justify-center rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            onClick={() => testsQuery.refetch()}
          >
            Retry
          </button>
        </div>
      )}

      {testsQuery.isSuccess && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(pageData?.content ?? []).length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                No tests available.
              </div>
            ) : (
              (pageData?.content ?? []).map((test) => (
                <div key={test.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="min-w-0">
                    <div className="truncate text-base font-semibold text-slate-900">{test.title}</div>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {test.description ?? 'No description provided.'}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {test.questionIds.length} questions
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        Time limit: {test.timeLimit} min
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        Pass score: {test.passingScore}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <Link
                      to={`/tests/${encodeURIComponent(test.id)}`}
                      className="inline-flex w-full items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                    >
                      Start Exam
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  )
}
