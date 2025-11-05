import { useState, useEffect } from 'react'

import { CheckCircle, X, AlertCircle, Info, Clock } from 'lucide-react'

// Toast context for managing toasts globally
let toastId = 0
const toastCallbacks = new Set()

export const toast = {
  success: (message, options = {}) => {
    showToast({ type: 'success', message, ...options })
  },
  error: (message, options = {}) => {
    showToast({ type: 'error', message, ...options })
  },
  info: (message, options = {}) => {
    showToast({ type: 'info', message, ...options })
  },
  warning: (message, options = {}) => {
    showToast({ type: 'warning', message, ...options })
  }
}

function showToast(toastData) {
  const id = ++toastId
  const toastItem = { id, ...toastData, createdAt: Date.now() }
  
  toastCallbacks.forEach(callback => callback(toastItem))
  
  // Auto-dismiss after duration
  const duration = toastData.duration || 4000
  if (duration > 0) {
    setTimeout(() => {
      dismissToast(id)
    }, duration)
  }
}

function dismissToast(id) {
  toastCallbacks.forEach(callback => callback({ id, dismiss: true }))
}

// Toast component
export function Toast({ toast: toastData, onDismiss }) {
  const handleDismiss = () => {
    onDismiss(toastData.id)
  }

  const getToastConfig = (type) => {
    switch (type) {
      case 'success':
        return {
          icon: CheckCircle,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-800',
          iconColor: 'text-green-600',
          progressColor: 'bg-green-500'
        }
      case 'error':
        return {
          icon: AlertCircle,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800',
          iconColor: 'text-red-600',
          progressColor: 'bg-red-500'
        }
      case 'warning':
        return {
          icon: Clock,
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-800',
          iconColor: 'text-yellow-600',
          progressColor: 'bg-yellow-500'
        }
      case 'info':
      default:
        return {
          icon: Info,
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          textColor: 'text-blue-800',
          iconColor: 'text-blue-600',
          progressColor: 'bg-blue-500'
        }
    }
  }

  const config = getToastConfig(toastData.type)
  const Icon = config.icon

  return (
    <div
      className={`
        ${config.bgColor} ${config.borderColor} ${config.textColor}
        border rounded-lg shadow-lg p-4 mb-3 max-w-md w-full
        backdrop-blur-sm relative overflow-hidden
      `}
    >

      {/* Progress bar */}
      {toastData.duration && toastData.duration > 0 && (
        <div
          className={`absolute bottom-0 left-0 h-1 ${config.progressColor}`}
          style={{ width: '100%' }}
        />
      )}

      <div className="flex items-start space-x-3">
        <Icon className={`w-5 h-5 ${config.iconColor} mt-0.5 flex-shrink-0`} />
        
        <div className="flex-1 min-w-0">
          {toastData.title && (
            <p className="font-semibold text-sm mb-1">{toastData.title}</p>
          )}
          <p className="text-sm">{toastData.message}</p>
          {toastData.description && (
            <p className="text-xs mt-1 opacity-75">{toastData.description}</p>
          )}
        </div>

        <button
          onClick={handleDismiss}
          className={`${config.iconColor} hover:opacity-75 transition-opacity flex-shrink-0`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

// Toast container component
export function ToastContainer() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const handleToast = (toastData) => {
      if (toastData.dismiss) {
        setToasts(prev => prev.filter(t => t.id !== toastData.id))
      } else {
        setToasts(prev => [...prev, toastData])
      }
    }

    toastCallbacks.add(handleToast)
    return () => toastCallbacks.delete(handleToast)
  }, [])

  const handleDismiss = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          toast={toast}
          onDismiss={handleDismiss}
        />
      ))}
    </div>
  )
}