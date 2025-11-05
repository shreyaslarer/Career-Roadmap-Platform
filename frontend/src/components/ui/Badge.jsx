import { forwardRef } from 'react'
import { cn } from '../../utils/cn'

const Badge = forwardRef(({ className, variant = 'primary', ...props }, ref) => {
  const variants = {
    primary: 'badge-primary',
    secondary: 'badge-secondary',
    success: 'badge-success',
    warning: 'badge-warning',
    error: 'badge-error',
    outline: 'border border-gray-300 text-gray-700'
  }

  return (
    <div
      ref={ref}
      className={cn('badge', variants[variant], className)}
      {...props}
    />
  )
})

Badge.displayName = 'Badge'

export { Badge }