import { useState } from 'react'
import { importUsers } from '../api/adminService'
import type { UserImportResponse } from '../api/types'

export default function AdminImportPage() {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<UserImportResponse | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const fileName = file?.name ?? ''

  function resetAll() {
    setFile(null)
    setError(null)
    setResult(null)
    setIsUploading(false)
  }

  async function handleUpload() {
    setError(null)
    setResult(null)

    if (!file) {
      setError('CSV file is required.')
      return
    }

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Only .csv files are supported.')
      return
    }

    setIsUploading(true)
    try {
      const response = await importUsers(file)
      setResult(response)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Import failed.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Admin User Import</h1>
        <p className="mt-1 text-slate-600">Upload a CSV file to import users and groups.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">CSV file</label>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => {
              const selected = e.target.files?.[0] ?? null
              setFile(selected)
              setError(null)
            }}
            className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white"
          />
          {fileName && <div className="mt-2 text-sm text-slate-600">Selected: {fileName}</div>}
        </div>

        {error && <div className="text-sm text-rose-700">{error}</div>}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isUploading}
            onClick={() => void handleUpload()}
            className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {isUploading ? 'Uploading…' : 'Upload CSV'}
          </button>

          <button
            type="button"
            disabled={isUploading}
            onClick={resetAll}
            className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      </div>

      {result && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Import Summary</h2>
          <div className="grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
            <div>
              <span className="font-medium text-slate-900">Total processed:</span> {result.totalProcessed}
            </div>
            <div>
              <span className="font-medium text-slate-900">Users created:</span> {result.usersCreated}
            </div>
            <div>
              <span className="font-medium text-slate-900">Groups created:</span> {result.groupsCreated}
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-slate-900">Errors</div>
            {result.errors.length === 0 ? (
              <div className="mt-1 text-sm text-emerald-700">No import errors.</div>
            ) : (
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-rose-700">
                {result.errors.map((item, idx) => (
                  <li key={`${idx}-${item}`}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
