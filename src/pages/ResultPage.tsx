import { Link, useLocation, useParams } from 'react-router-dom'
import type { SubmitAttemptResult } from '../api/attemptsService'

export default function ResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>()
  const location = useLocation()

  const state = location.state as { result?: SubmitAttemptResult } | null
  const result = state?.result

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Exam Result</h1>
          <p className="mt-1 text-sm text-slate-600">Attempt: {attemptId ?? '—'}</p>
        </div>

        <div className="mt-6">
          {!result ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Result data is not available on this page load.
              <div className="mt-3">
                <Link to="/dashboard" className="font-medium underline">
                  Return to Dashboard
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
              <div className="text-sm font-medium text-slate-700">Backend status</div>
              <div className="mt-2 text-2xl font-semibold text-slate-900">{result.status}</div>
              <div className="mt-2 text-sm text-slate-700">Attempt ID: {result.attemptId}</div>
              <div className="mt-4 text-sm font-medium text-slate-700">Score</div>
              <div className="mt-1 text-3xl font-semibold text-slate-900">
                {result.score === null ? 'Pending' : result.score}
              </div>

              {result.score === null && (
                <div className="mt-3 text-sm text-slate-600">This result may require manual grading.</div>
              )}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Back to Dashboard
            </Link>
            <Link
              to="/history"
              className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              View History
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
