import { BrowserRouter, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './components/layouts/MainLayout'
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

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/tests/:testId" element={<ExamPlayer />} />
            <Route path="/attempts/:attemptId/result" element={<ResultPage />} />

            <Route element={<ProtectedRoute allowedRoles={['TEACHER', 'ADMIN']} />}>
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
