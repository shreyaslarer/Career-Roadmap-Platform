import { useState, useEffect } from 'react'
import { CheckCircle, X, AlertCircle, Info, Clock, Zap } from 'lucide-react'
import { notificationService } from '../../services/notificationService'

// Re-export for backward compatibility
export const notification = notificationService

// Enhanced notification modal component
export function NotificationModal({ notification: notificationData, onDismiss }) {
  const [isVisible, setIsVisible] = useState(false)
  const [progress, setProgress] = useState(100)

  useEffect(() => {
    // Trigger entrance animation
    setTimeout(() => setIsVisible(true), 50)

    // Progress bar animation
    if (notificationData.duration && notificationData.duration > 0) {
      const interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev - (100 / (notificationData.duration / 100))
          return newProgress <= 0 ? 0 : newProgress
        })
      }, 100)

      return () => clearInterval(interval)
    }
  }, [notificationData.duration])

  const handleDismiss = () => {
    setIsVisible(false)
    setTimeout(() => onDismiss(notificationData.id), 300)
  }

  const getNotificationConfig = (type) => {
    switch (type) {
      case 'success':
        return {
          icon: CheckCircle,
          bgGradient: 'from-white/95 via-white/90 to-white/95',
          borderColor: 'border-green-200/60',
          textColor: 'text-gray-800',
          iconColor: 'text-green-600',
          progressColor: 'bg-gradient-to-r from-green-500 to-emerald-500',
          shadowColor: 'shadow-xl shadow-green-500/10',
          glowColor: 'shadow-green-400/20'
        }
      case 'error':
        return {
          icon: AlertCircle,
          bgGradient: 'from-white/95 via-white/90 to-white/95',
          borderColor: 'border-red-200/60',
          textColor: 'text-gray-800',
          iconColor: 'text-red-600',
          progressColor: 'bg-gradient-to-r from-red-500 to-rose-500',
          shadowColor: 'shadow-xl shadow-red-500/10',
          glowColor: 'shadow-red-400/20'
        }
      case 'warning':
        return {
          icon: Clock,
          bgGradient: 'from-white/95 via-white/90 to-white/95',
          borderColor: 'border-yellow-200/60',
          textColor: 'text-gray-800',
          iconColor: 'text-yellow-600',
          progressColor: 'bg-gradient-to-r from-yellow-500 to-amber-500',
          shadowColor: 'shadow-xl shadow-yellow-500/10',
          glowColor: 'shadow-yellow-400/20'
        }
      case 'info':
      default:
        return {
          icon: Info,
          bgGradient: 'from-white/95 via-white/90 to-white/95',
          borderColor: 'border-blue-200/60',
          textColor: 'text-gray-800',
          iconColor: 'text-blue-600',
          progressColor: 'bg-gradient-to-r from-blue-500 to-indigo-500',
          shadowColor: 'shadow-xl shadow-blue-500/10',
          glowColor: 'shadow-blue-400/20'
        }
    }
  }

  const config = getNotificationConfig(notificationData.type)
  const Icon = config.icon

  return (
    <div
      className={`
        fixed inset-0 z-50 flex items-center justify-center p-4
        transition-all duration-300 ease-out
        ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}
      `}
    >
      {/* Backdrop */}
      <div 
        className={`
          absolute inset-0 bg-black/20 backdrop-blur-sm
          transition-opacity duration-300
          ${isVisible ? 'opacity-100' : 'opacity-0'}
        `}
        onClick={handleDismiss}
      />

      {/* Modal */}
      <div
        className={`
          relative bg-gradient-to-br ${config.bgGradient}
          backdrop-blur-xl border ${config.borderColor}
          rounded-2xl ${config.shadowColor}
          p-6 max-w-sm w-full mx-4
          transform transition-all duration-300 ease-out
          ${isVisible 
            ? 'scale-100 translate-y-0' 
            : 'scale-95 translate-y-4'
          }
          hover:${config.glowColor}
        `}
      >
        {/* Progress bar */}
        {notificationData.duration && notificationData.duration > 0 && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200/50 rounded-t-2xl overflow-hidden">
            <div
              className={`h-full ${config.progressColor} transition-all duration-100 ease-linear rounded-t-2xl`}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Close button */}
        <button
          onClick={handleDismiss}
          className={`
            absolute top-3 right-3 w-7 h-7 rounded-lg
            bg-gray-100/80 hover:bg-gray-200/80 backdrop-blur-sm
            flex items-center justify-center
            transition-all duration-200 hover:scale-110
            text-gray-600 hover:text-gray-800
          `}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content */}
        <div className="relative">
          {/* Icon */}
          <div className={`
            w-12 h-12 rounded-xl bg-gray-100/80 backdrop-blur-sm
            flex items-center justify-center mb-4
            shadow-sm border border-gray-200/50
          `}>
            <Icon className={`w-6 h-6 ${config.iconColor}`} />
          </div>

          {/* Title */}
          {notificationData.title && (
            <h3 className={`text-lg font-semibold ${config.textColor} mb-2 leading-tight`}>
              {notificationData.title}
            </h3>
          )}

          {/* Message */}
          <p className={`text-sm ${config.textColor} mb-3 leading-relaxed`}>
            {notificationData.message}
          </p>

          {/* Description */}
          {notificationData.description && (
            <p className={`text-xs ${config.textColor} opacity-75 mb-4 leading-relaxed`}>
              {notificationData.description}
            </p>
          )}

          {/* Action buttons */}
          {(notificationData.action || notificationData.secondaryAction) && (
            <div className="flex items-center space-x-3">
              {notificationData.action && (
                <button
                  onClick={() => {
                    notificationData.action.onClick?.()
                    handleDismiss()
                  }}
                  className={`
                    px-6 py-3 rounded-xl font-semibold text-white
                    bg-gradient-to-r ${config.progressColor}
                    hover:shadow-lg hover:scale-105
                    transition-all duration-200
                    flex items-center space-x-2
                  `}
                >
                  {notificationData.action.icon && (
                    <notificationData.action.icon className="w-4 h-4" />
                  )}
                  <span>{notificationData.action.label}</span>
                </button>
              )}

              {notificationData.secondaryAction && (
                <button
                  onClick={() => {
                    notificationData.secondaryAction.onClick?.()
                    handleDismiss()
                  }}
                  className={`
                    px-6 py-3 rounded-xl font-semibold
                    bg-white/30 hover:bg-white/40 backdrop-blur-sm
                    border border-white/20 hover:border-white/30
                    ${config.textColor}
                    hover:scale-105 transition-all duration-200
                    flex items-center space-x-2
                  `}
                >
                  {notificationData.secondaryAction.icon && (
                    <notificationData.secondaryAction.icon className="w-4 h-4" />
                  )}
                  <span>{notificationData.secondaryAction.label}</span>
                </button>
              )}
            </div>
          )}

          {/* Auto-dismiss indicator */}
          {!notificationData.action && !notificationData.secondaryAction && (
            <div className={`text-xs ${config.textColor} opacity-50 text-center`}>
              Auto-dismiss in {Math.ceil((notificationData.duration || 3000) / 1000)}s
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Notification container component
export function NotificationContainer() {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const handleNotification = (notificationData) => {
      if (notificationData.dismiss) {
        setNotifications(prev => prev.filter(n => n.id !== notificationData.id))
      } else {
        // Only show one notification at a time for modal experience
        setNotifications([notificationData])
      }
    }

    notificationService.addCallback(handleNotification)
    return () => notificationService.removeCallback(handleNotification)
  }, [])

  const handleDismiss = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  return (
    <>
      {notifications.map(notification => (
        <NotificationModal
          key={notification.id}
          notification={notification}
          onDismiss={handleDismiss}
        />
      ))}
    </>
  )
}