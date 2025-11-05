// Notification service - separate from React components for Fast Refresh compatibility
let notificationId = 0
const notificationCallbacks = new Set()

function showNotification(notificationData) {
  const id = ++notificationId
  const notificationItem = { id, ...notificationData, createdAt: Date.now() }
  
  notificationCallbacks.forEach(callback => callback(notificationItem))
  
  // Auto-dismiss after duration
  const duration = notificationData.duration || 3000
  if (duration > 0) {
    setTimeout(() => {
      dismissNotification(id)
    }, duration)
  }
}

function dismissNotification(id) {
  notificationCallbacks.forEach(callback => callback({ id, dismiss: true }))
}

// Notification API
export const notificationService = {
  success: (message, options = {}) => {
    showNotification({ type: 'success', message, ...options })
  },
  error: (message, options = {}) => {
    showNotification({ type: 'error', message, ...options })
  },
  info: (message, options = {}) => {
    showNotification({ type: 'info', message, ...options })
  },
  warning: (message, options = {}) => {
    showNotification({ type: 'warning', message, ...options })
  },
  
  // Callback management
  addCallback: (callback) => {
    notificationCallbacks.add(callback)
  },
  
  removeCallback: (callback) => {
    notificationCallbacks.delete(callback)
  }
}

// Legacy compatibility
export const notification = notificationService