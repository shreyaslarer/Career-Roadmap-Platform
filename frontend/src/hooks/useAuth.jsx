import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // Verify token and get user data
      fetchUserProfile()
    } else {
      setLoading(false)
    }
  }, [])

  const fetchUserProfile = async () => {
    try {
      const userData = await authAPI.getProfile()
      setUser(userData)
    } catch (error) {
      localStorage.removeItem('token')
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    const { token } = await authAPI.login(email, password)

    // save token for subsequent requests
    localStorage.setItem('token', token)

    // Immediately fetch complete profile to populate context
    await refreshUser()

    return user
  }

  const register = async (name, email, password) => {
    try {
      const { token } = await authAPI.register(name, email, password)

      localStorage.setItem('token', token)

      // fetch full profile after registration
      const userData = await refreshUser()

      return userData
    } catch (err) {
      localStorage.removeItem('token')
      throw err
    }
  }

  const loginWithGoogle = async (idToken) => {
    try {
      const { token } = await authAPI.googleLogin(idToken)
      localStorage.setItem('token', token)
      const userData = await refreshUser()
      return userData
    } catch (err) {
      localStorage.removeItem('token')
      throw err
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  const refreshUser = async () => {
    try {
      const userData = await authAPI.getProfile()
      setUser(userData)
    } catch (error) {
      console.error('Failed to refresh user data:', error)
    }
  }

  const value = {
    user,
    login,
    register,
    loginWithGoogle,
    logout,
    loading,
    refreshUser
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook for accessing auth context
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}