import { Link } from 'react-router-dom'
import { Home, ArrowLeft, RefreshCw } from 'lucide-react'
import { SITE_NAME } from '../brand'
import { Logo } from '../components/ui/Logo'

export function NotFound() {
  const handleGoBack = () => {
    window.history.back()
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Simple Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <Logo size="md" showText={false} className="mr-3" />
            <div>
              <span className="text-2xl font-bold text-gray-800">SkillMapper</span>
              <span className="text-xs text-gray-400 block">SKILL TO CAREER MAPPER</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm text-gray-400 uppercase tracking-wide">
            <Link to="/" className="hover:text-gray-600 transition-colors">Home</Link>
            <Link to="/skills" className="hover:text-gray-600 transition-colors">Services</Link>
            <Link to="/careers" className="hover:text-gray-600 transition-colors">About Us</Link>
            <Link to="/profile" className="hover:text-gray-600 transition-colors">Contact Us</Link>
            <Link to="/help" className="hover:text-gray-600 transition-colors">FAQ</Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Illustration */}
            <div className="order-2 lg:order-1 flex justify-center">
              <div className="relative max-w-lg w-full">
                <img
                  src="/404error.png"
                  alt="404 Error Illustration"
                  className="w-full h-auto"
                />
              </div>
            </div>

            {/* Right Side - Content */}
            <div className="order-1 lg:order-2 text-center lg:text-left">
              {/* Large ERROR Text */}
              <div className="mb-8">
                <h1 className="text-8xl lg:text-9xl font-black text-pink-500 leading-none mb-4">
                  ERROR!
                </h1>
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-6">
                  PAGE NOT FOUND
                </h2>
              </div>

              {/* Description */}
              <p className="text-gray-600 text-lg leading-relaxed mb-8 max-w-md mx-auto lg:mx-0">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit,
                sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
              </p>

              {/* Go Back Button */}
              <button
                onClick={handleGoBack}
                className="inline-flex items-center px-8 py-4 bg-blue-400 hover:bg-blue-500 text-white font-semibold rounded-full transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                GO BACK
              </button>

              {/* Additional Action Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/">
                  <button className="inline-flex items-center px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-all duration-200 transform hover:scale-105">
                    <Home className="w-4 h-4 mr-2" />
                    Home Page
                  </button>
                </Link>

                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-all duration-200 transform hover:scale-105"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Subtle background shapes matching the uploaded design */}
        <div className="absolute top-20 left-10 w-8 h-8 bg-blue-200 rounded-lg opacity-30 transform rotate-12"></div>
        <div className="absolute top-32 right-20 w-6 h-6 bg-pink-200 rounded-full opacity-40"></div>
        <div className="absolute bottom-40 left-20 w-4 h-4 bg-yellow-200 rounded-full opacity-50"></div>
        <div className="absolute bottom-60 right-32 w-10 h-10 bg-purple-200 rounded-lg opacity-30 transform -rotate-12"></div>
        <div className="absolute top-1/2 left-8 w-3 h-3 bg-green-200 rounded-full opacity-40"></div>
        <div className="absolute top-1/3 right-12 w-5 h-5 bg-indigo-200 rounded-lg opacity-35 transform rotate-45"></div>

        {/* Plus signs */}
        <div className="absolute top-24 left-1/4 text-gray-200 text-2xl font-light opacity-30">+</div>
        <div className="absolute bottom-32 right-1/4 text-gray-200 text-xl font-light opacity-25">+</div>
        <div className="absolute top-1/2 right-8 text-gray-200 text-lg font-light opacity-30">+</div>

        {/* Circles */}
        <div className="absolute top-40 right-1/3 w-2 h-2 border border-gray-300 rounded-full opacity-40"></div>
        <div className="absolute bottom-48 left-1/3 w-3 h-3 border border-gray-300 rounded-full opacity-35"></div>
      </div>
    </div>
  )
}