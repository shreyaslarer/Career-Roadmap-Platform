import { useAuth } from '../hooks/useAuth'
import { Navigate } from 'react-router-dom'

export function AuthRedirect({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  // If user is logged in, redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  // If not logged in, show the public page
  return children
}