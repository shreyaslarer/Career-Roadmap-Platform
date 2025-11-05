import { AlertCircle, Info, Clock, Shield } from 'lucide-react'

export function ErrorMessage({ error, type = 'error' }) {
  if (!error) return null

  const getErrorDetails = (errorMessage) => {
    // Rate limiting errors
    if (errorMessage.includes('Too many') || errorMessage.includes('429')) {
      return {
        icon: Clock,
        title: 'Too Many Attempts',
        message: 'You\'ve made too many requests. Please wait a few minutes before trying again.',
        solution: 'Wait 5 minutes and try again, or refresh the page.',
        color: 'orange'
      }
    }

    // Validation errors
    if (errorMessage.includes('Name must be between')) {
      return {
        icon: AlertCircle,
        title: 'Invalid Name',
        message: 'Your name should be between 2-50 characters and contain only letters and spaces.',
        solution: 'Try: "John Doe" or "Sarah Smith"',
        color: 'red'
      }
    }

    if (errorMessage.includes('valid email')) {
      return {
        icon: AlertCircle,
        title: 'Invalid Email',
        message: 'Please enter a valid email address.',
        solution: 'Try: "yourname@gmail.com" or "user@example.com"',
        color: 'red'
      }
    }

    if (errorMessage.includes('Password must contain')) {
      return {
        icon: AlertCircle,
        title: 'Weak Password',
        message: 'Your password needs at least one uppercase letter, one lowercase letter, and one number.',
        solution: 'Try: "Password123" or "MyPass456"',
        color: 'red'
      }
    }

    if (errorMessage.includes('Password must be between')) {
      return {
        icon: AlertCircle,
        title: 'Password Length',
        message: 'Password must be between 6-100 characters long.',
        solution: 'Make it longer (at least 6 characters) or shorter (max 100 characters)',
        color: 'red'
      }
    }

    if (errorMessage.includes('User already exists')) {
      return {
        icon: Info,
        title: 'Account Already Exists',
        message: 'An account with this email already exists.',
        solution: 'Try logging in instead, or use a different email address.',
        color: 'blue'
      }
    }

    if (errorMessage.includes('Invalid credentials')) {
      return {
        icon: Shield,
        title: 'Login Failed',
        message: 'The email or password you entered is incorrect.',
        solution: 'Double-check your email and password, or try registering if you don\'t have an account.',
        color: 'red'
      }
    }

    if (errorMessage.includes('Passwords do not match')) {
      return {
        icon: AlertCircle,
        title: 'Passwords Don\'t Match',
        message: 'The password and confirm password fields don\'t match.',
        solution: 'Make sure both password fields have exactly the same text.',
        color: 'red'
      }
    }

    // Network errors
    if (errorMessage.includes('Network Error') || errorMessage.includes('ERR_NETWORK')) {
      return {
        icon: AlertCircle,
        title: 'Connection Problem',
        message: 'Unable to connect to the server.',
        solution: 'Check your internet connection and make sure the backend server is running.',
        color: 'red'
      }
    }

    // Default error
    return {
      icon: AlertCircle,
      title: 'Something Went Wrong',
      message: errorMessage,
      solution: 'Please try again or contact support if the problem persists.',
      color: 'red'
    }
  }

  const errorDetails = getErrorDetails(error)
  const Icon = errorDetails.icon

  const colorClasses = {
    red: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: 'text-red-500'
    },
    orange: {
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-800',
      icon: 'text-orange-500'
    },
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      icon: 'text-blue-500'
    }
  }

  const colors = colorClasses[errorDetails.color]

  return (
    <div className={`${colors.bg} ${colors.border} border rounded-lg p-4 mb-4`}>
      <div className="flex items-start space-x-3">
        <Icon className={`w-5 h-5 ${colors.icon} mt-0.5 flex-shrink-0`} />
        <div className="flex-1">
          <h4 className={`font-semibold ${colors.text} mb-1`}>
            {errorDetails.title}
          </h4>
          <p className={`text-sm ${colors.text} mb-2`}>
            {errorDetails.message}
          </p>
          <div className={`text-xs ${colors.text} bg-white/50 rounded px-2 py-1 border-l-2 border-current`}>
            <strong>💡 Solution:</strong> {errorDetails.solution}
          </div>
        </div>
      </div>
    </div>
  )
}