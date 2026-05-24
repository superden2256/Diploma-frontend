import { LogIn, LogOut, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Navbar() {
  const { isAuthenticated, user, login, logout } = useAuth()
  const isTeacher = Boolean(user?.roles.includes('TEACHER'))

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-sm font-semibold text-slate-900">
            EduTest Platform
          </Link>
          <nav className="hidden items-center gap-3 text-sm text-slate-600 sm:flex">
            <Link to="/" className="hover:text-slate-900">
              Home
            </Link>
            <Link to="/dashboard" className="hover:text-slate-900">
              Dashboard
            </Link>
            <Link to="/profile" className="hover:text-slate-900">
              Profile
            </Link>
            {isTeacher && (
              <>
                <Link to="/teacher/questions" className="hover:text-slate-900">
                  Teacher Questions
                </Link>
                <Link to="/teacher/tests" className="hover:text-slate-900">
                  Teacher Tests
                </Link>
                <Link to="/teacher/manual-checks" className="hover:text-slate-900">
                  Manual Checks
                </Link>
                <Link to="/teacher/analytics" className="hover:text-slate-900">
                  Analytics
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <div className="hidden items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 sm:flex">
                <User className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-[14rem] truncate">{user?.name ?? 'User'}</span>
              </div>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void login()}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
