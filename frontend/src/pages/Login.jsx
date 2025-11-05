import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'

import { Button } from '../components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { useAuth } from '../hooks/useAuth'
import { notify } from '../utils/notifications'
import { AuthLogo } from '../components/ui/Logo'

export function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [googleReady, setGoogleReady] = useState(false)
  const [googleRendered, setGoogleRendered] = useState(false)

  const { login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const googleBtnRef = useRef(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await login(formData.email, formData.password)
      navigate('/dashboard')
    } catch (err) {
      console.log('Login error:', err) // For debugging
      
      // Handle different types of errors with notifications
      if (err.response?.status === 503 || err.response?.data?.error === 'DATABASE_CONNECTION_ERROR') {
        // Database connection error - redirect to database error page
        navigate('/database-error')
        return
      } else if (err.response?.status === 429) {
        notify.error('Too many login attempts. Please wait a few minutes before trying again.', {
          title: 'Rate Limited ⏰',
          description: 'For security reasons, please wait before attempting to login again.'
        })
      } else if (err.response?.status === 400 && err.response?.data?.message?.includes('Invalid credentials')) {
        notify.error('Invalid email or password. Please check your credentials and try again.', {
          title: 'Login Failed 🔐',
          description: 'Make sure your email and password are correct.'
        })
      } else if (err.response?.data?.errors) {
        const validationErrors = err.response.data.errors.map(error => error.msg).join('. ')
        notify.error(validationErrors, {
          title: 'Validation Error ⚠️'
        })
      } else if (err.code === 'ERR_NETWORK') {
        notify.networkError()
      } else {
        notify.error(err.response?.data?.message || 'Login failed. Please try again.', {
          title: 'Login Failed ❌'
        })
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId) {
      console.warn('VITE_GOOGLE_CLIENT_ID is not set')
      return
    }

    const handleCredentialResponse = async (credentialResponse) => {
      setError('')
      setGoogleLoading(true)
      try {
        const idToken = credentialResponse?.credential
        if (!idToken) throw new Error('Missing Google credential')
        await loginWithGoogle(idToken)
        navigate('/dashboard')
      } catch (err) {
        console.error('Google login error:', err)
        notify.error('Google Sign-In failed. Please try again.', {
          title: 'Google Login Failed 🔐'
        })
      } finally {
        setGoogleLoading(false)
      }
    }

    let cancelled = false
    const tryInit = () => {
      if (cancelled) return true
      const g = window.google?.accounts?.id
      if (g) {
        setGoogleReady(true)
        if (googleBtnRef.current && googleBtnRef.current.childElementCount === 0) {
          g.initialize({
            client_id: clientId,
            callback: handleCredentialResponse,
            auto_select: false,
            context: 'signin',
            cancel_on_tap_outside: true,
            itp_support: true,
            use_fedcm_for_prompt: true,
          })
          g.renderButton(googleBtnRef.current, {
            theme: 'filled_blue',
            size: 'large',
            text: 'continue_with',
            shape: 'pill',
            width: 320,
            logo_alignment: 'left'
          })
          setGoogleRendered(true)
          // Non-blocking One Tap for modern UX
          g.prompt()
        }
        return true
      }
      return false
    }

    if (!tryInit()) {
      const interval = setInterval(() => {
        if (tryInit()) clearInterval(interval)
      }, 300)
      const timeout = setTimeout(() => clearInterval(interval), 10000)
      return () => {
        cancelled = true
        clearInterval(interval)
        clearTimeout(timeout)
      }
    }

    return () => {
      cancelled = true
    }
  }, [loginWithGoogle, navigate])

  const handleGoogleFallbackClick = () => {
    const g = window.google?.accounts?.id
    if (!g) {
      setError('Google Sign-In is not available. Please refresh and try again.')
      return
    }
    // Trigger One Tap as a fallback; the credential callback will handle login
    g.prompt()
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
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome Back</h1>
              <p className="text-lg text-gray-600" style={{ lineHeight: '1.6' }}>
                Sign in to your account to continue your career journey
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
              <div className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <ErrorMessage error={error} />

                  <div className="space-y-5">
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
                          placeholder="Enter your password"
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
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        name="remember-me"
                        type="checkbox"
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                        Remember me
                      </label>
                    </div>
                    <div className="text-sm">
                      <a href="#" className="font-medium text-blue-600 hover:text-blue-500 transition-colors">
                        Forgot password?
                      </a>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || googleLoading}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-400 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Signing In...
                      </div>
                    ) : (
                      'Sign In'
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div className="mt-8">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-gray-300" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-white text-gray-500 font-medium">Or continue with</span>
                    </div>
                  </div>
                  
                  <div className="mt-6 w-full flex flex-col items-center gap-3">
                    {/* GIS button container: hidden until rendered to avoid empty space */}
                    <div className="w-full flex justify-center">
                      <div
                        ref={googleBtnRef}
                        className={googleRendered ? 'w-full min-h-[44px]' : 'hidden'}
                      />
                    </div>

                    {/* Fallback until GIS button renders */}
                    {!googleRendered && (
                      <button
                        type="button"
                        onClick={handleGoogleFallbackClick}
                        disabled={googleLoading}
                        aria-busy={googleLoading}
                        aria-live="polite"
                        className={`w-full h-14 inline-flex items-center justify-center gap-3 rounded-xl border-2 border-gray-200 bg-white/50 backdrop-blur-sm px-4 text-base font-semibold text-gray-700 shadow-sm hover:bg-white hover:border-gray-300 hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 ${googleLoading ? 'opacity-70 cursor-not-allowed transform-none' : ''}`}
                      >
                        {/* Simple G icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-5 w-5">
                          <path fill="#EA4335" d="M24 9.5c3.94 0 7.5 1.63 10.06 4.26l6.72-6.72C36.7 2.7 30.7 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.91 6.14C12.25 13.58 17.65 9.5 24 9.5z"/>
                          <path fill="#34A853" d="M24 48c6.48 0 12-2.4 16.32-6.4l-7.68-6c-2.16 1.46-4.94 2.32-8.64 2.32-6.35 0-11.75-4.08-13.53-9.86l-7.9 6.1C6.5 42.62 14.62 48 24 48z"/>
                          <path fill="#4A90E2" d="M40.32 41.6C44.09 38.21 46.5 33.46 46.5 28c0-1.29-.12-2.53-.35-3.72H24v8.05h12.65c-.55 2.99-2.3 5.52-4.99 7.27l7.66 6z"/>
                          <path fill="#FBBC05" d="M10.47 27.06A14.5 14.5 0 0 1 9.5 24c0-1.06.18-2.09.47-3.06l-7.91-6.14A23.94 23.94 0 0 0 0 24c0 3.89.9 7.57 2.56 10.78l7.91-6.14z"/>
                        </svg>
                        {googleLoading ? (
                          <div className="flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                            Signing in...
                          </div>
                        ) : (
                          'Continue with Google'
                        )}
                      </button>
                    )}
                  </div>

                  <div className="mt-8 text-center">
                    <p className="text-gray-600">
                      Don't have an account?{' '}
                      <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                        Sign up for free
                      </Link>
                    </p>
                  </div>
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
            
            {/* Floating testimonial */}
            <div className="absolute -bottom-6 -left-6 bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20 max-w-sm">
              <div className="flex items-center mb-3">
                <div className="flex text-yellow-500">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="ml-2 text-sm font-medium text-gray-700">4.9/5</span>
              </div>
              <p className="text-sm text-gray-600 italic">
                "SkillMapper helped me land my dream job in tech!"
              </p>
              <p className="text-xs text-gray-500 mt-2 font-medium">- Sarah, Software Engineer</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}