import { useEffect, useRef } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute() {
  const { isAuthenticated, login } = useAuth()
  const loginStartedRef = useRef(false)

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

  return <Outlet />
}
