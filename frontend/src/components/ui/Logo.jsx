import { LOGO_SRC, LOGO_ALT, SITE_NAME } from '../../brand'

export function Logo({ 
  size = 'md', 
  showText = true, 
  className = '',
  textClassName = '',
  imageClassName = '',
  variant = 'default' 
}) {
  const sizes = {
    xs: { container: 'w-6 h-6', image: 'w-5 h-5', text: 'text-sm' },
    sm: { container: 'w-8 h-8', image: 'w-6 h-6', text: 'text-base' },
    md: { container: 'w-10 h-10', image: 'w-8 h-8', text: 'text-xl' },
    lg: { container: 'w-12 h-12', image: 'w-10 h-10', text: 'text-2xl' },
    xl: { container: 'w-16 h-16', image: 'w-14 h-14', text: 'text-3xl' },
    '2xl': { container: 'w-20 h-20', image: 'w-16 h-16', text: 'text-4xl' }
  }

  const variants = {
    default: 'bg-white border border-gray-200 shadow-sm',
    gradient: 'bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg',
    minimal: 'bg-transparent',
    dark: 'bg-gray-800 border border-gray-700'
  }

  const sizeConfig = sizes[size] || sizes.md
  const variantConfig = variants[variant] || variants.default

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      {/* Logo Image Container */}
      <div className={`
        ${sizeConfig.container} 
        ${variantConfig}
        rounded-lg overflow-hidden flex items-center justify-center
        ${imageClassName}
      `}>
        <img 
          src={LOGO_SRC} 
          alt={LOGO_ALT}
          className={`${sizeConfig.image} object-contain`}
        />
      </div>

      {/* Site Name */}
      {showText && (
        <span className={`
          font-bold text-gray-900 
          ${sizeConfig.text}
          ${textClassName}
        `}>
          <span className="text-blue-600">Skill</span>Mapper
        </span>
      )}
    </div>
  )
}

// Specialized logo variants for common use cases
export function NavbarLogo({ className = '' }) {
  return (
    <Logo 
      size="md" 
      showText={true} 
      className={className}
    />
  )
}

export function AuthLogo({ className = '' }) {
  return (
    <Logo 
      size="2xl" 
      showText={false} 
      className={`justify-center ${className}`}
      imageClassName="shadow-lg"
    />
  )
}

export function DashboardLogo({ className = '' }) {
  return (
    <Logo 
      size="lg" 
      showText={false} 
      className={className}
      imageClassName="shadow-lg animate-float"
    />
  )
}

export function FooterLogo({ className = '' }) {
  return (
    <Logo 
      size="sm" 
      showText={true} 
      className={className}
      textClassName="text-white"
      variant="minimal"
    />
  )
}