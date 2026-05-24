
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './components/layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import ExamPlayer from './pages/ExamPlayer'
import Home from './pages/Home'
import HistoryPage from './pages/HistoryPage'
import ProfilePage from './pages/ProfilePage'
import ResultPage from './pages/ResultPage'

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
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
