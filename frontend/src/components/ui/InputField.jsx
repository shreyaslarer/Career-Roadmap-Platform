import { useState } from 'react'
import { Check, X, Eye, EyeOff } from 'lucide-react'

export function InputField({ 
  label, 
  type = 'text', 
  name, 
  value, 
  onChange, 
  placeholder, 
  required = false,
  validation = null,
  icon: Icon,
  showPasswordToggle = false
}) {
  const [showPassword, setShowPassword] = useState(false)
  const [focused, setFocused] = useState(false)

  const inputType = showPasswordToggle ? (showPassword ? 'text' : 'password') : type

  // Real-time validation
  const getValidationStatus = () => {
    if (!validation || !value || !focused) return null

    const isValid = validation.test ? validation.test(value) : validation(value)
    return isValid
  }

  const validationStatus = getValidationStatus()

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      
      <div className="relative group">
        {Icon && (
          <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 transition-opacity group-focus-within:opacity-0" />
        )}
        
        <input
          id={name}
          name={name}
          type={inputType}
          required={required}
          className={`input ${Icon ? 'pl-14' : ''} ${showPasswordToggle ? 'pr-12' : 'pr-10'} ${
            validationStatus === true ? 'border-green-500 focus:ring-green-500' :
            validationStatus === false ? 'border-red-500 focus:ring-red-500' : ''
          }`}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
          {validationStatus === true && (
            <Check className="w-5 h-5 text-green-500" />
          )}
          {validationStatus === false && (
            <X className="w-5 h-5 text-red-500" />
          )}
          
          {showPasswordToggle && (
            <button
              type="button"
              className="text-gray-400 hover:text-gray-600"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>
      
      {validation && validation.hint && focused && (
        <p className="text-xs text-gray-500 mt-1">
          {validation.hint}
        </p>
      )}
    </div>
  )
}