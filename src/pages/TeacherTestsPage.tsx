import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { getQuestions } from '../api/questionsService'
import { createTest, deleteTest, getTests, updateTest } from '../api/testsService'
import type { TestResponse, UpsertTestRequest } from '../api/types'

type TestFormState = {
  title: string
  description: string
  timeLimit: string
  passingScore: string
  selectedQuestionIds: string[]
  dynamicRulesText: string
}

const defaultForm: TestFormState = {
  title: '',
  description: '',
  timeLimit: '30',
  passingScore: '60',
  selectedQuestionIds: [],
  dynamicRulesText: '',
}

export default function TeacherTestsPage() {
  const [editingTestId, setEditingTestId] = useState<string | null>(null)
  const [form, setForm] = useState<TestFormState>(defaultForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)

  const testsQuery = useQuery({
    queryKey: ['teacherTests', 0, 20],
    queryFn: () => getTests({ page: 0, size: 20 }),
  })

  const questionsQuery = useQuery({
    queryKey: ['teacherQuestionPool'],
    queryFn: () => getQuestions(),
  })

  const saveMutation = useMutation({
    mutationFn: (payload: { id: string | null; data: UpsertTestRequest }) =>
      payload.id ? updateTest(payload.id, payload.data) : createTest(payload.data),
    onSuccess: () => {
      setFormSuccess(editingTestId ? 'Test updated.' : 'Test created.')
      setFormError(null)
      setEditingTestId(null)
      setForm(defaultForm)
      void testsQuery.refetch()
    },
    onError: (err: unknown) => {
      setFormSuccess(null)
      setFormError(err instanceof Error ? err.message : 'Failed to save test.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTest(id),
    onSuccess: () => {
      void testsQuery.refetch()
    },
  })

  const tests = useMemo(() => testsQuery.data?.content ?? [], [testsQuery.data])
  const questions = useMemo(() => questionsQuery.data ?? [], [questionsQuery.data])

  function startEdit(test: TestResponse) {
    setEditingTestId(test.id)
    setFormError(null)
    setFormSuccess(null)
    setForm({
      title: test.title,
      description: test.description ?? '',
      timeLimit: String(test.timeLimit),
      passingScore: String(test.passingScore),
      selectedQuestionIds: test.questionIds,
      dynamicRulesText: test.dynamicRules ? JSON.stringify(test.dynamicRules, null, 2) : '',
    })
  }

  function resetForm() {
    setEditingTestId(null)
    setForm(defaultForm)
    setFormError(null)
    setFormSuccess(null)
  }

  function validateAndBuildPayload(): UpsertTestRequest | null {
    const timeLimit = Number(form.timeLimit)
    const passingScore = Number(form.passingScore)

    if (!form.title.trim()) {
      setFormError('Title is required.')
      return null
    }
    if (Number.isNaN(timeLimit) || timeLimit < 1) {
      setFormError('Time limit must be a number >= 1.')
      return null
    }
    if (Number.isNaN(passingScore) || passingScore < 0) {
      setFormError('Passing score must be a number >= 0.')
      return null
    }

    let dynamicRules: unknown[] | null = null
    if (form.dynamicRulesText.trim()) {
      try {
        const parsed = JSON.parse(form.dynamicRulesText)
        if (!Array.isArray(parsed)) {
          setFormError('Dynamic rules JSON must be an array.')
          return null
        }
        dynamicRules = parsed
      } catch {
        setFormError('Dynamic rules must be valid JSON.')
        return null
      }
    }

    return {
      title: form.title.trim(),
      description: form.description.trim() || null,
      timeLimit,
      passingScore,
      questionIds: form.selectedQuestionIds,
      dynamicRules,
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Teacher Tests</h1>
        <p className="mt-1 text-slate-600">Create and manage tests.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-slate-900">{editingTestId ? 'Edit Test' : 'Create Test'}</div>
          {editingTestId && (
            <button type="button" onClick={resetForm} className="text-sm font-medium text-slate-700 underline">
              Cancel edit
            </button>
          )}
        </div>

        {formError && <div className="text-sm text-rose-700">{formError}</div>}
        {formSuccess && <div className="text-sm text-emerald-700">{formSuccess}</div>}

        <input
          value={form.title}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          placeholder="Title"
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
        />

        <textarea
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          rows={3}
          placeholder="Description (optional)"
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={form.timeLimit}
            onChange={(e) => setForm((prev) => ({ ...prev, timeLimit: e.target.value }))}
            placeholder="Time limit (minutes)"
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          />
          <input
            value={form.passingScore}
            onChange={(e) => setForm((prev) => ({ ...prev, passingScore: e.target.value }))}
            placeholder="Passing score"
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium text-slate-700">Question IDs</div>
          {questionsQuery.isLoading && <div className="text-sm text-slate-600">Loading questions…</div>}
          {questionsQuery.isError && (
            <div className="text-sm text-rose-700">
              {questionsQuery.error instanceof Error ? questionsQuery.error.message : 'Failed to load questions.'}
            </div>
          )}
          {questionsQuery.isSuccess && questions.length === 0 && (
            <div className="text-sm text-slate-600">No questions available.</div>
          )}
          {questionsQuery.isSuccess && questions.length > 0 && (
            <div className="max-h-56 space-y-2 overflow-y-auto rounded-md border border-slate-200 p-3">
              {questions.map((q) => {
                const checked = form.selectedQuestionIds.includes(q.id)
                return (
                  <label key={q.id} className="flex items-start gap-2 text-sm text-slate-800">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          selectedQuestionIds: e.target.checked
                            ? [...prev.selectedQuestionIds, q.id]
                            : prev.selectedQuestionIds.filter((id) => id !== q.id),
                        }))
                      }}
                    />
                    <span>
                      {q.title} <span className="text-slate-500">({q.id})</span>
                    </span>
                  </label>
                )
              })}
            </div>
          )}
        </div>

        <textarea
          value={form.dynamicRulesText}
          onChange={(e) => setForm((prev) => ({ ...prev, dynamicRulesText: e.target.value }))}
          rows={4}
          placeholder="Dynamic rules JSON array (optional)"
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
        />

        <button
          type="button"
          disabled={saveMutation.isPending}
          onClick={() => {
            setFormError(null)
            setFormSuccess(null)
            const payload = validateAndBuildPayload()
            if (!payload) return
            saveMutation.mutate({ id: editingTestId, data: payload })
          }}
          className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {saveMutation.isPending ? 'Saving…' : editingTestId ? 'Update test' : 'Create test'}
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="text-sm font-semibold text-slate-900">Tests</div>

        {testsQuery.isLoading && <div className="py-6 text-sm text-slate-600">Loading tests…</div>}

        {testsQuery.isError && (
          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-4">
            <div className="text-sm font-medium text-rose-800">Failed to load tests</div>
            <div className="mt-1 text-sm text-rose-700">
              {testsQuery.error instanceof Error ? testsQuery.error.message : 'Request failed.'}
            </div>
          </div>
        )}

        {testsQuery.isSuccess && tests.length === 0 && <div className="py-6 text-sm text-slate-600">No tests found.</div>}

        {testsQuery.isSuccess && tests.length > 0 && (
          <div className="mt-3 space-y-3">
            {tests.map((test) => (
              <div key={test.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{test.title}</div>
                    <div className="mt-1 text-sm text-slate-700">{test.description ?? 'No description provided.'}</div>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                      <span>Time limit: {test.timeLimit}</span>
                      <span>Passing score: {test.passingScore}</span>
                      <span>Questions: {test.questionIds.length}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(test)}
                      className="rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-900 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => {
                        if (!window.confirm('Delete this test?')) return
                        deleteMutation.mutate(test.id)
                      }}
                      className="rounded-md border border-rose-200 px-3 py-1.5 text-sm text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
