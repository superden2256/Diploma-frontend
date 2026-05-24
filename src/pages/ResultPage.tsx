import { Link, useLocation, useParams } from "react-router-dom";
import type { SubmitAttemptResult } from "../api/attemptsService";

function normalizePercentage(
  result: SubmitAttemptResult | undefined,
): number | null {
  if (!result) return null;
  const raw = result?.score ?? null;
  if (typeof raw !== "number" || Number.isNaN(raw)) return null;
  if (raw <= 1) return Math.round(raw * 100);
  return Math.round(raw);
}

export default function ResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const location = useLocation();

  const state = location.state as { result?: SubmitAttemptResult } | null;
  const result = state?.result;
  const percentage = normalizePercentage(result);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Exam Result</h1>
          <p className="mt-1 text-sm text-slate-600">
            Attempt: {attemptId ?? "—"}
          </p>
        </div>

        <div className="mt-6">
          {percentage === null ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Result data isn’t available on this page load.
              <div className="mt-2 text-amber-800/90">
                If you refreshed the page, consider re-submitting from the exam
                flow.
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
              <div className="text-sm font-medium text-slate-700">
                Final score
              </div>
              <div className="mt-2 text-4xl font-semibold text-slate-900">
                {percentage}%
              </div>
              {result?.status && <p>Status: {result.status}</p>}

              {result?.attemptId && <p>Attempt ID: {result.attemptId}</p>}

              {result?.score == null && (
                <p>Your result may require manual grading.</p>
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
  );
}
