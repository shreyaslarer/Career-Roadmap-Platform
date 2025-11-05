import { notificationService } from '../services/notificationService'

// Enhanced notification utilities with predefined configurations
export const notify = {
  // Success notifications
  success: (message, options = {}) => {
    notificationService.success(message, {
      title: options.title || 'Success! ✅',
      description: options.description,
      duration: options.duration || 3000,
      ...options
    })
  },

  // Error notifications
  error: (message, options = {}) => {
    notificationService.error(message, {
      title: options.title || 'Error ❌',
      description: options.description,
      duration: options.duration || 3000,
      ...options
    })
  },

  // Warning notifications
  warning: (message, options = {}) => {
    notificationService.warning(message, {
      title: options.title || 'Warning ⚠️',
      description: options.description,
      duration: options.duration || 3000,
      ...options
    })
  },

  // Info notifications
  info: (message, options = {}) => {
    notificationService.info(message, {
      title: options.title || 'Information ℹ️',
      description: options.description,
      duration: options.duration || 3000,
      ...options
    })
  },

  // Predefined common notifications
  skillsUpdated: (count) => {
    const message = count === 0 
      ? 'All skills have been removed from your profile'
      : `Successfully added ${count} skills to your profile!`
    
    notificationService.success(message, {
      title: 'Skills Updated! 🎯',
      description: 'Your profile has been updated and career matches will be refreshed.',
      duration: 3000
    })
  },

  profileUpdated: () => {
    notificationService.success('Your profile has been updated successfully!', {
      title: 'Profile Updated! ✨',
      description: 'Your changes have been saved and are now visible.',
      duration: 3000
    })
  },

  saveError: (context = 'data') => {
    notificationService.error(`Failed to save ${context}. Please try again.`, {
      title: 'Save Failed ❌',
      description: 'There was an issue saving your changes. Please check your connection and try again.',
      duration: 3000
    })
  },

  validationError: () => {
    notificationService.warning('Please fix the validation errors before continuing.', {
      title: 'Validation Required ⚠️',
      description: 'Check the highlighted fields and correct any errors.',
      duration: 3000
    })
  },

  networkError: () => {
    notificationService.error('Unable to connect to the server.', {
      title: 'Network Error 🌐',
      description: 'Please check your internet connection and try again.',
      duration: 3000
    })
  },

  // Action-based notifications
  withAction: (type, message, options = {}) => {
    const config = {
      success: { title: 'Success! ✅', duration: 3000 },
      error: { title: 'Error ❌', duration: 3000 },
      warning: { title: 'Warning ⚠️', duration: 3000 },
      info: { title: 'Information ℹ️', duration: 3000 }
    }

    notificationService[type](message, {
      ...config[type],
      ...options,
      action: options.action,
      secondaryAction: options.secondaryAction
    })
  }
}

// Migration helper - can be used to easily replace toast calls
export const toast = {
  success: (message, options = {}) => notify.success(message, options),
  error: (message, options = {}) => notify.error(message, options),
  warning: (message, options = {}) => notify.warning(message, options),
  info: (message, options = {}) => notify.info(message, options)
}