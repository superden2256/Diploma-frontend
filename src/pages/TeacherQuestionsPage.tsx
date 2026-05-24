import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { createQuestion, deleteQuestion, getQuestions, updateQuestion } from '../api/questionsService'
import type { CmsQuestionResponse, QuestionType, UpsertQuestionRequest } from '../api/types'

type QuestionFormState = {
  type: QuestionType
  title: string
  content: string
  difficulty: string
  tagsInput: string
  options: Array<{ text: string; isCorrect: boolean }>
  correctAnswer: string
}

const defaultForm: QuestionFormState = {
  type: 'CHOICE',
  title: '',
  content: '',
  difficulty: '0',
  tagsInput: '',
  options: [{ text: '', isCorrect: false }],
  correctAnswer: '',
}

function parseTags(tagsInput: string): string[] {
  return tagsInput
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}

export default function TeacherQuestionsPage() {
  const [tagsFilterInput, setTagsFilterInput] = useState('')
  const [difficultyFilterInput, setDifficultyFilterInput] = useState('')
  const [appliedTags, setAppliedTags] = useState<string[]>([])
  const [appliedDifficulty, setAppliedDifficulty] = useState<number | undefined>(undefined)

  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null)
  const [form, setForm] = useState<QuestionFormState>(defaultForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [filterError, setFilterError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)

  const questionsQuery = useQuery({
    queryKey: ['teacherQuestions', appliedTags.join('|'), appliedDifficulty ?? 'any'],
    queryFn: () => getQuestions({ tags: appliedTags, difficulty: appliedDifficulty }),
  })

  const saveMutation = useMutation({
    mutationFn: (payload: { id: string | null; data: UpsertQuestionRequest }) =>
      payload.id ? updateQuestion(payload.id, payload.data) : createQuestion(payload.data),
    onSuccess: () => {
      setFormSuccess(editingQuestionId ? 'Question updated.' : 'Question created.')
      setFormError(null)
      setFilterError(null)
      setEditingQuestionId(null)
      setForm(defaultForm)
      void questionsQuery.refetch()
    },
    onError: (err: unknown) => {
      setFormSuccess(null)
      setFormError(err instanceof Error ? err.message : 'Failed to save question.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteQuestion(id),
    onSuccess: () => {
      void questionsQuery.refetch()
    },
  })

  const isEditing = Boolean(editingQuestionId)

  const questionRows = useMemo(() => questionsQuery.data ?? [], [questionsQuery.data])

  function startEdit(question: CmsQuestionResponse) {
    setEditingQuestionId(question.id)
    setFormError(null)
    setFormSuccess(null)
    setForm({
      type: question.type,
      title: question.title,
      content: question.content,
      difficulty: String(question.difficulty),
      tagsInput: question.tags.join(', '),
      options:
        question.type === 'CHOICE'
          ? (question.options ?? [{ text: '' }]).map((opt) => ({ text: opt.text, isCorrect: false }))
          : [{ text: '', isCorrect: false }],
      correctAnswer: '',
    })
  }

  function resetForm() {
    setEditingQuestionId(null)
    setForm(defaultForm)
    setFormError(null)
    setFilterError(null)
    setFormSuccess(null)
  }

  function validateAndBuildPayload(): UpsertQuestionRequest | null {
    const difficulty = Number(form.difficulty)
    if (!form.title.trim()) {
      setFormError('Title is required.')
      return null
    }
    if (!form.content.trim()) {
      setFormError('Content is required.')
      return null
    }
    if (Number.isNaN(difficulty) || difficulty < 0) {
      setFormError('Difficulty must be a number >= 0.')
      return null
    }

    const tags = parseTags(form.tagsInput)

    if (form.type === 'CHOICE') {
      const validOptions = form.options.map((o) => ({ ...o, text: o.text.trim() })).filter((o) => o.text)
      if (validOptions.length < 1) {
        setFormError('CHOICE question requires at least one option with text.')
        return null
      }
      if (!validOptions.some((option) => option.isCorrect)) {
        setFormError('CHOICE question requires at least one correct option.')
        return null
      }

      return {
        type: 'CHOICE',
        title: form.title.trim(),
        content: form.content.trim(),
        difficulty,
        tags,
        options: validOptions,
      }
    }

    if (!form.correctAnswer.trim()) {
      setFormError('OPEN question requires a correct answer.')
      return null
    }

    return {
      type: 'OPEN',
      title: form.title.trim(),
      content: form.content.trim(),
      difficulty,
      tags,
      correctAnswer: form.correctAnswer.trim(),
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Teacher Question Bank</h1>
        <p className="mt-1 text-slate-600">Manage question templates used in tests.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="text-sm font-semibold text-slate-900">Filters</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={tagsFilterInput}
            onChange={(e) => setTagsFilterInput(e.target.value)}
            placeholder="Tags (comma-separated)"
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          />
          <input
            value={difficultyFilterInput}
            onChange={(e) => setDifficultyFilterInput(e.target.value)}
            placeholder="Difficulty"
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              const parsed = parseTags(tagsFilterInput)
              const difficulty = difficultyFilterInput.trim() ? Number(difficultyFilterInput) : undefined
              if (difficultyFilterInput.trim() && Number.isNaN(difficulty)) {
                setFilterError('Difficulty filter must be a number.')
                return
              }
              setFilterError(null)
              setAppliedTags(parsed)
              setAppliedDifficulty(difficulty)
            }}
            className="inline-flex items-center justify-center rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Apply filters
          </button>
          <button
            type="button"
            onClick={() => {
              setTagsFilterInput('')
              setDifficultyFilterInput('')
              setAppliedTags([])
              setAppliedDifficulty(undefined)
              setFilterError(null)
            }}
            className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
          >
            Clear filters
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-slate-900">{isEditing ? 'Edit Question' : 'Create Question'}</div>
          {isEditing && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm font-medium text-slate-700 underline"
            >
              Cancel edit
            </button>
          )}
        </div>

        {isEditing && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Correct answers are not returned by the API and must be re-entered before saving.
          </div>
        )}

        {filterError && <div className="text-sm text-rose-700">{filterError}</div>}
        {formError && <div className="text-sm text-rose-700">{formError}</div>}
        {formSuccess && <div className="text-sm text-emerald-700">{formSuccess}</div>}

        <div className="grid gap-3 sm:grid-cols-2">
          <select
            value={form.type}
            onChange={(e) => {
              const nextType = e.target.value as QuestionType
              setForm((prev) => ({
                ...prev,
                type: nextType,
                options: nextType === 'CHOICE' ? prev.options : [{ text: '', isCorrect: false }],
                correctAnswer: nextType === 'OPEN' ? prev.correctAnswer : '',
              }))
            }}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="CHOICE">CHOICE</option>
            <option value="OPEN">OPEN</option>
          </select>
          <input
            value={form.difficulty}
            onChange={(e) => setForm((prev) => ({ ...prev, difficulty: e.target.value }))}
            placeholder="Difficulty"
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <input
          value={form.title}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          placeholder="Title"
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
        />

        <textarea
          value={form.content}
          onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
          rows={4}
          placeholder="Content"
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
        />

        <input
          value={form.tagsInput}
          onChange={(e) => setForm((prev) => ({ ...prev, tagsInput: e.target.value }))}
          placeholder="Tags (comma-separated)"
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
        />

        {form.type === 'CHOICE' ? (
          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-700">Options</div>
            {form.options.map((option, idx) => (
              <div key={`opt-${idx}`} className="flex items-center gap-2">
                <input
                  value={option.text}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      options: prev.options.map((o, i) =>
                        i === idx ? { ...o, text: e.target.value } : o,
                      ),
                    }))
                  }
                  placeholder={`Option ${idx + 1}`}
                  className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                />
                <label className="inline-flex items-center gap-1 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={option.isCorrect}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        options: prev.options.map((o, i) =>
                          i === idx ? { ...o, isCorrect: e.target.checked } : o,
                        ),
                      }))
                    }
                  />
                  Correct
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      options: prev.options.filter((_, i) => i !== idx),
                    }))
                  }
                  className="rounded-md border border-slate-200 px-2 py-1 text-sm text-slate-700"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  options: [...prev.options, { text: '', isCorrect: false }],
                }))
              }
              className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              Add option
            </button>
          </div>
        ) : (
          <input
            value={form.correctAnswer}
            onChange={(e) => setForm((prev) => ({ ...prev, correctAnswer: e.target.value }))}
            placeholder="Correct answer"
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          />
        )}

        <button
          type="button"
          disabled={saveMutation.isPending}
          onClick={() => {
            setFormError(null)
            setFormSuccess(null)
            const payload = validateAndBuildPayload()
            if (!payload) return
            saveMutation.mutate({ id: editingQuestionId, data: payload })
          }}
          className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {saveMutation.isPending ? 'Saving…' : isEditing ? 'Update question' : 'Create question'}
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="text-sm font-semibold text-slate-900">Questions</div>

        {questionsQuery.isLoading && <div className="py-6 text-sm text-slate-600">Loading questions…</div>}

        {questionsQuery.isError && (
          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-4">
            <div className="text-sm font-medium text-rose-800">Failed to load questions</div>
            <div className="mt-1 text-sm text-rose-700">
              {questionsQuery.error instanceof Error ? questionsQuery.error.message : 'Request failed.'}
            </div>
          </div>
        )}

        {questionsQuery.isSuccess && questionRows.length === 0 && (
          <div className="py-6 text-sm text-slate-600">No questions found.</div>
        )}

        {questionsQuery.isSuccess && questionRows.length > 0 && (
          <div className="mt-3 space-y-3">
            {questionRows.map((question) => (
              <div key={question.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{question.title}</div>
                    <div className="mt-1 text-xs text-slate-600">{question.type}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(question)}
                      className="rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-900 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => {
                        if (!window.confirm('Delete this question?')) return
                        deleteMutation.mutate(question.id)
                      }}
                      className="rounded-md border border-rose-200 px-3 py-1.5 text-sm text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div className="mt-2 text-sm text-slate-700">{question.content}</div>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span>Difficulty: {question.difficulty}</span>
                  <span>Created: {question.createdAt || '—'}</span>
                  <span>Tags: {question.tags.length ? question.tags.join(', ') : '—'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
