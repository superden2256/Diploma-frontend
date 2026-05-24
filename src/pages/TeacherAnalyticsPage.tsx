import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getTestAnalytics } from '../api/reportsService'
import { getTests } from '../api/testsService'

export default function TeacherAnalyticsPage() {
  const [selectedTestId, setSelectedTestId] = useState('')
  const [passingScoreInput, setPassingScoreInput] = useState('60')
  const [appliedPassingScore, setAppliedPassingScore] = useState(60)
  const [formError, setFormError] = useState<string | null>(null)

  const testsQuery = useQuery({
    queryKey: ['analyticsTestsList', 0, 50],
    queryFn: () => getTests({ page: 0, size: 50 }),
  })

  const tests = useMemo(() => testsQuery.data?.content ?? [], [testsQuery.data])

  const analyticsQuery = useQuery({
    queryKey: ['testAnalytics', selectedTestId, appliedPassingScore],
    queryFn: () => getTestAnalytics(selectedTestId, appliedPassingScore),
    enabled: Boolean(selectedTestId),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Test Analytics</h1>
        <p className="mt-1 text-slate-600">Review score metrics for a selected test.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="text-sm font-semibold text-slate-900">Filters</div>

        {testsQuery.isLoading && <div className="text-sm text-slate-600">Loading tests…</div>}

        {testsQuery.isError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
            <div className="text-sm font-medium text-rose-800">Failed to load tests</div>
            <div className="mt-1 text-sm text-rose-700">
              {testsQuery.error instanceof Error ? testsQuery.error.message : 'Request failed.'}
            </div>
          </div>
        )}

        {testsQuery.isSuccess && tests.length === 0 && (
          <div className="text-sm text-slate-600">No tests available for analytics.</div>
        )}

        {testsQuery.isSuccess && tests.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-[1fr_220px_auto] sm:items-end">
            <label className="block">
              <div className="mb-1 text-xs font-medium text-slate-600">Test</div>
              <select
                value={selectedTestId}
                onChange={(e) => setSelectedTestId(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Select a test</option>
                {tests.map((test) => (
                  <option key={test.id} value={test.id}>
                    {test.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <div className="mb-1 text-xs font-medium text-slate-600">Passing score</div>
              <input
                value={passingScoreInput}
                onChange={(e) => setPassingScoreInput(e.target.value)}
                type="number"
                step="any"
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                const parsed = Number(passingScoreInput)
                if (Number.isNaN(parsed)) {
                  setFormError('Passing score must be a number.')
                  return
                }
                setFormError(null)
                setAppliedPassingScore(parsed)
                void analyticsQuery.refetch()
              }}
              className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Load analytics
            </button>
          </div>
        )}

        {formError && <div className="text-sm text-rose-700">{formError}</div>}
      </div>

      {selectedTestId && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
          {analyticsQuery.isLoading && <div className="text-sm text-slate-600">Loading analytics…</div>}

          {analyticsQuery.isError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
              <div className="text-sm font-medium text-rose-800">Failed to load analytics</div>
              <div className="mt-1 text-sm text-rose-700">
                {analyticsQuery.error instanceof Error ? analyticsQuery.error.message : 'Request failed.'}
              </div>
            </div>
          )}

          {analyticsQuery.isSuccess && (
            <>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Overview</h2>
                <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="text-slate-600">Total Attempts</div>
                    <div className="mt-1 font-semibold text-slate-900">{analyticsQuery.data.overview.totalAttempts}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="text-slate-600">Average Score</div>
                    <div className="mt-1 font-semibold text-slate-900">{analyticsQuery.data.overview.averageScore}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="text-slate-600">Highest Score</div>
                    <div className="mt-1 font-semibold text-slate-900">{analyticsQuery.data.overview.highestScore}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="text-slate-600">Lowest Score</div>
                    <div className="mt-1 font-semibold text-slate-900">{analyticsQuery.data.overview.lowestScore}</div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-900">Success Metrics</h2>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="text-slate-600">Passed Attempts</div>
                    <div className="mt-1 font-semibold text-slate-900">{analyticsQuery.data.successMetrics.passedAttempts}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="text-slate-600">Failed Attempts</div>
                    <div className="mt-1 font-semibold text-slate-900">{analyticsQuery.data.successMetrics.failedAttempts}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="text-slate-600">Pass Rate %</div>
                    <div className="mt-1 font-semibold text-slate-900">{analyticsQuery.data.successMetrics.passRatePercentage}</div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-900">Score Distribution</h2>
                <div className="mt-2 space-y-2">
                  {Object.entries(analyticsQuery.data.scoreDistribution).map(([range, value]) => (
                    <div key={range} className="rounded-lg border border-slate-200 p-3 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-700">{range}</span>
                        <span className="font-semibold text-slate-900">{value}</span>
                      </div>
                      <div className="mt-2 h-2 w-full rounded-full bg-slate-100">
                        <div
                          className="h-2 rounded-full bg-slate-900"
                          style={{
                            width: `${
                              analyticsQuery.data.overview.totalAttempts > 0
                                ? Math.min(
                                    100,
                                    (value / analyticsQuery.data.overview.totalAttempts) * 100,
                                  )
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
