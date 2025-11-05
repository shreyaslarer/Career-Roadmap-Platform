# Enhanced Notification System

This project now uses a modern modal-based notification system that matches the UI design instead of basic toast notifications.

## Quick Migration Guide

### Old Toast System (Deprecated)
```javascript
import { toast } from '../components/ui/Toast'

toast.success('Profile updated!')
toast.error('Something went wrong')
```

### New Notification System (Recommended)
```javascript
import { notify } from '../utils/notifications'

notify.success('Profile updated!')
notify.error('Something went wrong')
```

## Available Notification Types

### Basic Notifications
```javascript
import { notify } from '../utils/notifications'

// Success notification
notify.success('Operation completed successfully!', {
  title: 'Success! ✅',
  description: 'Your changes have been saved.',
  duration: 4000
})

// Error notification
notify.error('Something went wrong', {
  title: 'Error ❌',
  description: 'Please try again or contact support.',
  duration: 5000
})

// Warning notification
notify.warning('Please review your input', {
  title: 'Warning ⚠️',
  description: 'Some fields need attention.',
  duration: 4000
})

// Info notification
notify.info('New feature available', {
  title: 'Information ℹ️',
  description: 'Check out the latest updates.',
  duration: 4000
})
```

### Predefined Common Notifications
```javascript
// Skills updated
notify.skillsUpdated(5) // Shows "Successfully added 5 skills..."

// Profile updated
notify.profileUpdated()

// Save error
notify.saveError('profile') // Shows "Failed to save profile..."

// Validation error
notify.validationError()

// Network error
notify.networkError()
```

### Notifications with Actions
```javascript
import { ArrowRight, Undo } from 'lucide-react'

notify.withAction('success', 'Skills updated successfully!', {
  title: 'Skills Updated! 🎯',
  description: 'Your profile has been updated.',
  action: {
    label: 'View Dashboard',
    icon: ArrowRight,
    onClick: () => navigate('/dashboard')
  },
  secondaryAction: {
    label: 'Undo',
    icon: Undo,
    onClick: () => undoChanges()
  }
})
```

## Advanced Usage

### Direct Notification API
```javascript
import { notification } from '../components/ui/NotificationModal'

notification.success('Custom notification', {
  title: 'Custom Title',
  description: 'Custom description',
  duration: 6000,
  action: {
    label: 'Action Button',
    onClick: () => console.log('Action clicked')
  }
})
```

### Custom Configuration
```javascript
notify.success('Message', {
  title: 'Custom Title 🎉',
  description: 'Detailed description here',
  duration: 0, // No auto-dismiss
  action: {
    label: 'Continue',
    onClick: () => handleContinue()
  },
  secondaryAction: {
    label: 'Cancel',
    onClick: () => handleCancel()
  }
})
```

## Features

- **Modal-based**: Full-screen overlay with backdrop blur
- **Animated**: Smooth entrance/exit animations
- **Progress bar**: Visual countdown for auto-dismiss
- **Action buttons**: Primary and secondary actions
- **Responsive**: Works on all screen sizes
- **Accessible**: Proper ARIA labels and keyboard navigation
- **Themed**: Matches your app's design system
- **Auto-dismiss**: Configurable timeout
- **One at a time**: Only shows one notification to avoid clutter

## Design System Integration

The notifications automatically match your app's design with:
- Gradient backgrounds
- Backdrop blur effects
- Consistent color schemes
- Proper spacing and typography
- Smooth animations
- Glass morphism effects

## Migration Checklist

1. ✅ Replace `toast.success()` with `notify.success()`
2. ✅ Replace `toast.error()` with `notify.error()`
3. ✅ Replace `toast.warning()` with `notify.warning()`
4. ✅ Replace `toast.info()` with `notify.info()`
5. ✅ Use predefined notifications for common cases
6. ✅ Add action buttons where appropriate
7. ✅ Test on mobile devices
8. ✅ Verify accessibility

## Best Practices

1. **Use predefined notifications** for common scenarios
2. **Keep messages concise** but informative
3. **Add descriptions** for important notifications
4. **Use appropriate durations** (4-6 seconds for most cases)
5. **Include actions** when users need to take next steps
6. **Test on mobile** to ensure good UX
7. **Use emojis sparingly** in titles for visual appeal