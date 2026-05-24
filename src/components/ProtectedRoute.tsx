import { useEffect, useMemo, useRef } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type ProtectedRouteProps = {
  allowedRoles?: string[]
}

function normalizeRole(role: string): string {
  const normalized = role.trim().toUpperCase()
  return normalized.startsWith('ROLE_') ? normalized.slice(5) : normalized
}

function getDefaultPath(roles: string[]): string {
  if (roles.includes('ADMIN')) return '/admin/import'
  if (roles.includes('TEACHER')) return '/teacher/questions'
  if (roles.includes('STUDENT')) return '/dashboard'
  return '/profile'
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { authLoading, isAuthenticated, login, user } = useAuth()
  const loginStartedRef = useRef(false)

  useEffect(() => {
    if (authLoading) return
    if (isAuthenticated) return
    if (loginStartedRef.current) return
    loginStartedRef.current = true
    void login()
  }, [authLoading, isAuthenticated, login])

  const normalizedRoles = useMemo(
    () => (user?.roles ?? []).map(normalizeRole),
    [user?.roles],
  )

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-sm text-slate-600">Initializing session…</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-sm text-slate-600">Redirecting to login…</div>
      </div>
    )
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const allowed = allowedRoles.map(normalizeRole)
    const isAllowed = allowed.some((role) => normalizedRoles.includes(role))
    if (!isAllowed) {
      const fallbackPath = getDefaultPath(normalizedRoles)
      if (typeof window !== 'undefined' && window.location.pathname === fallbackPath) {
        return (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
            <div className="text-sm font-medium text-rose-800">Unauthorized</div>
            <div className="mt-1 text-sm text-rose-700">You do not have access to this page.</div>
          </div>
        )
      }
      return <Navigate to={fallbackPath} replace />
    }
  }

  return <Outlet />
}
