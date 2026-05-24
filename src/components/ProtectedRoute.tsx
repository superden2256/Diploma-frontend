import { useEffect, useRef } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type ProtectedRouteProps = {
  allowedRoles?: string[]
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, login, user } = useAuth()
  const loginStartedRef = useRef(false)
  const location = useLocation()

  useEffect(() => {
    if (isAuthenticated) return
    if (loginStartedRef.current) return
    loginStartedRef.current = true
    void login()
  }, [isAuthenticated, login])

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-sm text-slate-600">Redirecting to login…</div>
      </div>
    )
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const roles = user?.roles ?? []
    const isAllowed = allowedRoles.some((role) => roles.includes(role))
    if (!isAllowed) {
      return <Navigate to="/dashboard" replace state={{ from: location.pathname }} />
    }
  }

  return <Outlet />
}
