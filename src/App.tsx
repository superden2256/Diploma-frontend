import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './components/layouts/MainLayout'
import { useAuth } from './context/AuthContext'
import AdminImportPage from './pages/AdminImportPage'
import Dashboard from './pages/Dashboard'
import ExamPlayer from './pages/ExamPlayer'
import HistoryPage from './pages/HistoryPage'
import Home from './pages/Home'
import ProfilePage from './pages/ProfilePage'
import ResultPage from './pages/ResultPage'
import TeacherAnalyticsPage from './pages/TeacherAnalyticsPage'
import TeacherManualChecksPage from './pages/TeacherManualChecksPage'
import TeacherQuestionsPage from './pages/TeacherQuestionsPage'
import TeacherTestsPage from './pages/TeacherTestsPage'

function AuthLanding() {
  const { authLoading, isAuthenticated, hasRole } = useAuth()

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-sm text-slate-600">Initializing session…</div>
      </div>
    )
  }

  if (!isAuthenticated) return <Home />
  if (hasRole('ADMIN')) return <Navigate to="/admin/import" replace />
  if (hasRole('TEACHER')) return <Navigate to="/teacher/questions" replace />
  if (hasRole('STUDENT')) return <Navigate to="/dashboard" replace />
  return <Navigate to="/profile" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<AuthLanding />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />

            <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/tests/:testId" element={<ExamPlayer />} />
              <Route path="/attempts/:attemptId/result" element={<ResultPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['TEACHER']} />}>
              <Route path="/teacher/questions" element={<TeacherQuestionsPage />} />
              <Route path="/teacher/tests" element={<TeacherTestsPage />} />
              <Route path="/teacher/manual-checks" element={<TeacherManualChecksPage />} />
              <Route path="/teacher/analytics" element={<TeacherAnalyticsPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin/import" element={<AdminImportPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
