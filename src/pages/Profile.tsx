import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user } = useAuth()

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>
        <p className="mt-1 text-slate-600">Data parsed from the JWT.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="text-sm text-slate-600">Name</div>
        <div className="font-medium text-slate-900">{user?.name ?? '—'}</div>

        <div className="mt-3 text-sm text-slate-600">Email</div>
        <div className="font-medium text-slate-900">{user?.email ?? '—'}</div>

        <div className="mt-3 text-sm text-slate-600">Roles</div>
        <div className="mt-1 flex flex-wrap gap-2">
          {(user?.roles ?? []).length === 0 ? (
            <span className="text-sm text-slate-500">—</span>
          ) : (
            user!.roles.map((role) => (
              <span
                key={role}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {role}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
