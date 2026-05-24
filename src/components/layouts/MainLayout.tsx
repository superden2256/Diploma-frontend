import { BarChart3, ClipboardCheck, History, LayoutDashboard, Settings, Shield, User } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../layout/Navbar'

export default function MainLayout() {
  const { hasRole } = useAuth()

  const isAdmin = hasRole('ADMIN')
  const isTeacher = hasRole('TEACHER')
  const isStudent = hasRole('STUDENT')

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        <aside className="hidden w-56 shrink-0 md:block">
          <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
            <nav className="flex flex-col gap-1">
              <NavLink to="/profile" className={({ isActive }) => ['flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'].join(' ')}><User className="h-4 w-4" aria-hidden="true" />My Profile</NavLink>

              {!isAdmin && isStudent && (
                <>
                  <NavLink to="/dashboard" className={({ isActive }) => ['flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'].join(' ')}><LayoutDashboard className="h-4 w-4" aria-hidden="true" />Dashboard</NavLink>
                  <NavLink to="/history" className={({ isActive }) => ['flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'].join(' ')}><History className="h-4 w-4" aria-hidden="true" />History</NavLink>
                </>
              )}

              {!isAdmin && isTeacher && (
                <>
                  <NavLink to="/teacher/questions" className={({ isActive }) => ['flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'].join(' ')}><ClipboardCheck className="h-4 w-4" aria-hidden="true" />Teacher Questions</NavLink>
                  <NavLink to="/teacher/tests" className={({ isActive }) => ['flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'].join(' ')}><Settings className="h-4 w-4" aria-hidden="true" />Teacher Tests</NavLink>
                  <NavLink to="/teacher/manual-checks" className={({ isActive }) => ['flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'].join(' ')}><ClipboardCheck className="h-4 w-4" aria-hidden="true" />Manual Checks</NavLink>
                  <NavLink to="/teacher/analytics" className={({ isActive }) => ['flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'].join(' ')}><BarChart3 className="h-4 w-4" aria-hidden="true" />Analytics</NavLink>
                </>
              )}

              {isAdmin && (
                <NavLink to="/admin/import" className={({ isActive }) => ['flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'].join(' ')}><Shield className="h-4 w-4" aria-hidden="true" />Admin Import</NavLink>
              )}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
