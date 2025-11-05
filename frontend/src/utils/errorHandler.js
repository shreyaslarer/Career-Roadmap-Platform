import { notify } from './notifications'

// Error types
export const ERROR_TYPES = {
  NETWORK: 'NETWORK',
  DATABASE: 'DATABASE', 
  AUTHENTICATION: 'AUTHENTICATION',
  VALIDATION: 'VALIDATION',
  NOT_FOUND: 'NOT_FOUND',
  SERVER: 'SERVER',
  UNKNOWN: 'UNKNOWN'
}

// Detect error type from error object
export function detectErrorType(error) {
  if (!error) return ERROR_TYPES.UNKNOWN

  // Network errors
  if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
    return ERROR_TYPES.NETWORK
  }

  // Database connection errors
  if (error.response?.status === 503 || 
      error.response?.data?.error === 'DATABASE_CONNECTION_ERROR' ||
      error.response?.data?.type === 'database' ||
      error.message?.includes('database') ||
      error.message?.includes('connection') ||
      error.response?.data?.message?.includes('database') ||
      error.response?.data?.message?.includes('MongoDB')) {
    return ERROR_TYPES.DATABASE
  }

  // Authentication errors
  if (error.response?.status === 401 || error.response?.status === 403) {
    return ERROR_TYPES.AUTHENTICATION
  }

  // Validation errors
  if (error.response?.status === 400 && error.response?.data?.errors) {
    return ERROR_TYPES.VALIDATION
  }

  // Not found errors
  if (error.response?.status === 404) {
    return ERROR_TYPES.NOT_FOUND
  }

  // Server errors
  if (error.response?.status >= 500) {
    return ERROR_TYPES.SERVER
  }

  return ERROR_TYPES.UNKNOWN
}

// Handle different types of errors with appropriate notifications
export function handleError(error, context = 'operation') {
  const errorType = detectErrorType(error)

  switch (errorType) {
    case ERROR_TYPES.NETWORK:
      notify.networkError()
      break

    case ERROR_TYPES.DATABASE:
      notify.error('Database connection issue detected', {
        title: 'Database Error 🗄️',
        description: 'We\'re experiencing database connectivity issues. Please try again in a moment.',
        duration: 6000,
        action: {
          label: 'Retry',
          onClick: () => window.location.reload()
        }
      })
      break

    case ERROR_TYPES.AUTHENTICATION:
      notify.error('Authentication required', {
        title: 'Access Denied 🔐',
        description: 'Please log in to continue.',
        duration: 5000,
        action: {
          label: 'Login',
          onClick: () => window.location.href = '/login'
        }
      })
      break

    case ERROR_TYPES.VALIDATION:
      const validationErrors = error.response.data.errors.map(err => err.msg).join('. ')
      notify.validationError(validationErrors)
      break

    case ERROR_TYPES.NOT_FOUND:
      notify.error('Resource not found', {
        title: 'Not Found 🔍',
        description: 'The requested resource could not be found.',
        duration: 4000
      })
      break

    case ERROR_TYPES.SERVER:
      notify.error(`Server error occurred during ${context}`, {
        title: 'Server Error ⚠️',
        description: 'Our servers are experiencing issues. Please try again later.',
        duration: 5000,
        action: {
          label: 'Retry',
          onClick: () => window.location.reload()
        }
      })
      break

    default:
      notify.error(error.response?.data?.message || error.message || `Failed to complete ${context}`, {
        title: 'Error ❌',
        description: 'An unexpected error occurred. Please try again.',
        duration: 4000
      })
  }
}

// Check if error should redirect to database error page
export function shouldShowDatabaseErrorPage(error) {
  const errorType = detectErrorType(error)
  return errorType === ERROR_TYPES.DATABASE
}

// Check if error should redirect to 404 page
export function shouldShow404Page(error) {
  const errorType = detectErrorType(error)
  return errorType === ERROR_TYPES.NOT_FOUND
}

// Global error boundary handler
export function setupGlobalErrorHandler() {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason)
    
    if (shouldShowDatabaseErrorPage(event.reason)) {
      window.location.href = '/database-error'
    } else {
      handleError(event.reason, 'background operation')
    }
  })

  // Handle global errors
  window.addEventListener('error', (event) => {
    console.error('Global error:', event.error)
    handleError(event.error, 'application')
  })
}

// API error interceptor helper
export function createErrorInterceptor(navigate) {
  return (error) => {
    const errorType = detectErrorType(error)
    
    // Redirect to appropriate error pages for critical errors
    if (errorType === ERROR_TYPES.DATABASE) {
      navigate('/database-error')
      return Promise.reject(error)
    }
    
    if (errorType === ERROR_TYPES.NOT_FOUND) {
      navigate('/404')
      return Promise.reject(error)
    }
    
    // Handle other errors with notifications
    handleError(error)
    return Promise.reject(error)
  }
}