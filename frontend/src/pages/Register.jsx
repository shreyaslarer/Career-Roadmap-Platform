import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react'

import { Button } from '../components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { useAuth } from '../hooks/useAuth'
import { notify } from '../utils/notifications'
import { AuthLogo } from '../components/ui/Logo'

export function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (formData.password !== formData.confirmPassword) {
      notify.error('Passwords do not match. Please make sure both password fields are identical.', {
        title: 'Password Mismatch ⚠️'
      })
      setLoading(false)
      return
    }

    try {
      await register(formData.name, formData.email, formData.password)
      navigate('/dashboard')
    } catch (err) {
      console.log('Registration error:', err) // For debugging
      
      // Handle different types of errors with notifications
      if (err.response?.status === 503 || err.response?.data?.error === 'DATABASE_CONNECTION_ERROR') {
        // Database connection error - redirect to database error page
        navigate('/database-error')
        return
      } else if (err.response?.status === 429) {
        notify.error('Too many registration attempts. Please wait a few minutes before trying again.', {
          title: 'Rate Limited ⏰',
          description: 'For security reasons, please wait before attempting to register again.'
        })
      } else if (err.response?.data?.errors) {
        const validationErrors = err.response.data.errors.map(error => error.msg).join('. ')
        notify.error(validationErrors, {
          title: 'Validation Error ⚠️',
          description: 'Please fix the highlighted issues and try again.'
        })
      } else if (err.response?.data?.message) {
        notify.error(err.response.data.message, {
          title: 'Registration Failed ❌'
        })
      } else if (err.code === 'ERR_NETWORK') {
        notify.networkError()
      } else {
        notify.error('Registration failed. Please try again.', {
          title: 'Registration Failed ❌'
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-purple-300 rounded-full mix-blend-multiply filter blur-2xl opacity-20"></div>
        <div className="absolute top-1/4 right-1/4 w-40 h-40 bg-pink-300 rounded-full mix-blend-multiply filter blur-2xl opacity-15"></div>
      </div>
      
      <div className="relative z-10 min-h-screen flex">
        {/* Left Column - Form */}
        <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-lg w-full">
            {/* Logo/Brand Section */}
            <div className="text-center mb-8">
              <AuthLogo className="mb-4" />
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Create Account</h1>
              <p className="text-lg text-gray-600" style={{ lineHeight: '1.6' }}>
                Join thousands of students mapping their career success
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
              <div className="p-8">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <ErrorMessage error={error} />

                  <div className="space-y-5">
                    <div>
                      <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-3">
                        Full Name
                      </label>
                      <div className="relative group">
                        <input
                          id="name"
                          name="name"
                          type="text"
                          required
                          className="w-full px-4 py-4 pl-12 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 transition-all duration-200 group-hover:border-gray-300"
                          placeholder="Enter your full name"
                          value={formData.name}
                          onChange={handleChange}
                        />
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-hover:text-gray-500" />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-3">
                        Email Address
                      </label>
                      <div className="relative group">
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          className="w-full px-4 py-4 pl-12 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 transition-all duration-200 group-hover:border-gray-300"
                          placeholder="Enter your email address"
                          value={formData.email}
                          onChange={handleChange}
                        />
                        <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-hover:text-gray-500" />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-3">
                        Password
                      </label>
                      <div className="relative group">
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          className="w-full px-4 py-4 pl-12 pr-12 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 transition-all duration-200 group-hover:border-gray-300"
                          placeholder="Create a strong password"
                          value={formData.password}
                          onChange={handleChange}
                        />
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-hover:text-gray-500" />
                        <button
                          type="button"
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 flex items-center" style={{ lineHeight: '1.4' }}>
                        <span className="w-2 h-2 bg-gray-300 rounded-full mr-2"></span>
                        Must be 6+ characters with uppercase, lowercase, and number
                      </p>
                    </div>

                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-3">
                        Confirm Password
                      </label>
                      <div className="relative group">
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type="password"
                          required
                          className="w-full px-4 py-4 pl-12 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 transition-all duration-200 group-hover:border-gray-300"
                          placeholder="Confirm your password"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                        />
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-hover:text-gray-500" />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center pt-2">
                    <input
                      id="terms"
                      name="terms"
                      type="checkbox"
                      required
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="terms" className="ml-3 block text-sm text-gray-700">
                      I agree to the{' '}
                      <a href="#" className="text-blue-600 hover:text-blue-500 font-medium">
                        Terms of Service
                      </a>{' '}
                      and{' '}
                      <a href="#" className="text-blue-600 hover:text-blue-500 font-medium">
                        Privacy Policy
                      </a>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-400 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:cursor-not-allowed disabled:transform-none mt-6"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Creating Account...
                      </div>
                    ) : (
                      'Create Account'
                    )}
                  </button>
                </form>

                <div className="mt-8 text-center">
                  <p className="text-gray-600">
                    Already have an account?{' '}
                    <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                      Sign in
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Image */}
        <div className="hidden lg:flex flex-1 items-center justify-center p-12 bg-gradient-to-br from-blue-600/5 to-purple-600/5">
          <div className="max-w-2xl w-full relative">
            {/* Decorative elements */}
            <div className="absolute -top-8 -left-8 w-24 h-24 bg-yellow-400/20 rounded-full blur-xl"></div>
            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-blue-500/20 rounded-full blur-xl"></div>
            
            <div className="relative bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
              <img 
                src="/loginsignupboy.png" 
                alt="Student learning and growing their career" 
                className="w-full h-auto object-contain drop-shadow-lg"
              />
            </div>
            
            {/* Floating success stats */}
            <div className="absolute -bottom-6 -left-6 bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20 max-w-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mr-3">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">95%</div>
                    <div className="text-xs text-gray-600">Success Rate</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">10K+</div>
                  <div className="text-xs text-gray-600">Students</div>
                </div>
              </div>
              <p className="text-sm text-gray-600 italic">
                "Join thousands who found their dream careers!"
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}