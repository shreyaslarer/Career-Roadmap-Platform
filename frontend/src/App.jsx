import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { Navbar } from './components/layout/Navbar'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Dashboard } from './pages/Dashboard'
import { Skills } from './pages/Skills'
import { Careers } from './pages/Careers'
import { Jobs } from './pages/Jobs'
import { Roadmap } from './pages/Roadmap'
import { Profile } from './pages/Profile'
import { NotFound } from './pages/NotFound'
import { DatabaseError } from './pages/DatabaseError'
import { CareerDetail } from './pages/CareerDetail'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthRedirect } from './components/AuthRedirect'
import { ToastContainer } from './components/ui/Toast'
import { NotificationContainer } from './components/ui/NotificationModal'
import { useEffect } from 'react'
import { SITE_NAME, LOGO_SRC, LOGO_ALT } from './brand'

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
})

// Scroll to top on route change
function ScrollToTop() {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])
  return null
}

// Plain routes without animations (global animations disabled)
function RouteTransitions() {
  const location = useLocation()
  return (
    <Routes location={location} key={location.pathname}>
      {/* Public Routes - redirect to dashboard if already logged in */}
      <Route path="/" element={
        <AuthRedirect>
          <Landing />
        </AuthRedirect>
      } />
      <Route path="/login" element={
        <AuthRedirect>
          <Login />
        </AuthRedirect>
      } />
      <Route path="/register" element={
        <AuthRedirect>
          <Register />
        </AuthRedirect>
      } />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/skills" element={
        <ProtectedRoute>
          <Skills />
        </ProtectedRoute>
      } />
      <Route path="/careers" element={
        <ProtectedRoute>
          <Careers />
        </ProtectedRoute>
      } />
      <Route path="/careers/:id" element={
        <ProtectedRoute>
          <CareerDetail />
        </ProtectedRoute>
      } />
      <Route path="/jobs" element={
        <ProtectedRoute>
          <Jobs />
        </ProtectedRoute>
      } />
      <Route path="/roadmap" element={
        <ProtectedRoute>
          <Roadmap />
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      } />
      
      {/* Error Pages */}
      <Route path="/database-error" element={<DatabaseError />} />
      <Route path="/404" element={<NotFound />} />
      
      {/* 404 Route - Must be last */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Navbar />
            <ToastContainer />
            <NotificationContainer />
            <ScrollToTop />
            <RouteTransitions />
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App