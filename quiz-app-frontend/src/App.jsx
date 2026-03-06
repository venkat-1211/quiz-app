import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { AnimatePresence } from 'framer-motion'

// Layouts
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'
import AdminLayout from './layouts/AdminLayout'

// Auth Pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'

// User Pages
import UserDashboard from './pages/user/Dashboard'
import QuizList from './pages/user/QuizList'
import QuizAttempt from './pages/user/QuizAttempt'
import QuizResults from './pages/user/QuizResults'
import ReviewAnswers from './pages/user/ReviewAnswers'
import Profile from './pages/user/Profile'
import Leaderboard from './pages/user/Leaderboard'

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard'
import QuizManagement from './pages/admin/QuizManagement'
import QuestionManagement from './pages/admin/QuestionManagement'
import CategoryManagement from './pages/admin/CategoryManagement'
import UserManagement from './pages/admin/UserManagement'
import Reports from './pages/admin/Reports'

// Components
import ProtectedRoute from './components/ProtectedRoute'
import LoadingSpinner from './components/LoadingSpinner'

function App() {
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const isLoading = useSelector((state) => state.auth.isLoading)

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        {/* User Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/quizzes" element={<QuizList />} />
            <Route path="/quiz/:slug/attempt" element={<QuizAttempt />} />
            <Route path="/quiz/:slug/results/:attemptId" element={<QuizResults />} />
            <Route path="/quiz/:slug/review/:attemptId" element={<ReviewAnswers />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute requiredRole="admin" />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/quizzes" element={<QuizManagement />} />
            <Route path="/admin/quizzes/:quizId/questions" element={<QuestionManagement />} />
            <Route path="/admin/categories" element={<CategoryManagement />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/reports" element={<Reports />} />
          </Route>
        </Route>
      </Routes>
    </AnimatePresence>
  )
}

export default App