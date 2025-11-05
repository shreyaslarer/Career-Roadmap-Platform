import { Link } from 'react-router-dom'
import { RefreshCw, Database, AlertTriangle, Wifi, Settings, Home } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { SITE_NAME } from '../brand'

export function DatabaseError() {
  const handleRefresh = () => {
    window.location.reload()
  }

  const handleRetry = async () => {
    // You can add a retry API call here
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-red-50 flex items-center justify-center p-4">
      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-red-400 rounded-full mix-blend-multiply filter blur-xl opacity-15 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-orange-600 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-yellow-300 rounded-full mix-blend-multiply filter blur-2xl opacity-20"></div>
        <div className="absolute top-1/4 right-1/4 w-40 h-40 bg-red-300 rounded-full mix-blend-multiply filter blur-2xl opacity-15"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Main Error Card */}
        <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-2xl p-8 lg:p-12 mb-8">
          <div className="absolute inset-0 bg-gradient-to-br from-red-600/5 via-orange-600/5 to-yellow-600/5"></div>
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-red-400/20 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-orange-500/20 rounded-full blur-2xl"></div>

          <div className="relative">
            {/* Icon and Status */}
            <div className="mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-red-500 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
                <Database className="w-12 h-12 text-white" />
              </div>
              
              <div className="inline-flex items-center space-x-3 bg-red-50/80 backdrop-blur-sm rounded-2xl px-6 py-3 border border-red-200/50 mb-6">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-red-800 font-bold text-lg">DATABASE CONNECTION ERROR</span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              <span className="bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent">
                Connection Lost
              </span>
            </h1>

            {/* Description */}
            <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              We're having trouble connecting to our database. This is usually temporary and should resolve itself shortly.
            </p>

            {/* Status Details */}
            <div className="bg-gray-50/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 mb-8 max-w-2xl mx-auto">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-orange-600" />
                What's happening?
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-left">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-gray-900">Database Offline</p>
                    <p className="text-gray-600 text-sm">Unable to establish connection</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-gray-900">Service Disruption</p>
                    <p className="text-gray-600 text-sm">Temporary service interruption</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-gray-900">Auto-Recovery</p>
                    <p className="text-gray-600 text-sm">System attempting to reconnect</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-gray-900">Monitoring Active</p>
                    <p className="text-gray-600 text-sm">Our team has been notified</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-2xl mx-auto">
                <button
                  onClick={handleRetry}
                  className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center"
                >
                  <RefreshCw className="w-5 h-5 mr-2" />
                  Retry Connection
                </button>
                
                <button
                  onClick={handleRefresh}
                  className="bg-white/80 backdrop-blur-sm border-2 border-gray-300 hover:border-orange-400 text-gray-700 hover:text-orange-600 px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center"
                >
                  <Wifi className="w-5 h-5 mr-2" />
                  Refresh Page
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-xl mx-auto">
                <Link to="/" className="flex-1">
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center">
                    <Home className="w-4 h-4 mr-2" />
                    Go Home
                  </Button>
                </Link>
              </div>
            </div>

            {/* Help Text */}
            <div className="mt-8">
              <p className="text-gray-500 text-sm mb-2">
                This issue is usually resolved within a few minutes.
              </p>
              <p className="text-gray-500 text-sm">
                If the problem persists, please 
                <a href="mailto:support@example.com" className="text-orange-600 hover:text-orange-800 font-medium ml-1 transition-colors">
                  contact our support team
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Database className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Database Status</h3>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-red-600 font-medium text-sm">Offline</span>
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-600 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Auto Recovery</h3>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
              <span className="text-yellow-600 font-medium text-sm">In Progress</span>
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Support Team</h3>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-blue-600 font-medium text-sm">Notified</span>
            </div>
          </div>
        </div>

        {/* Estimated Recovery Time */}
        <div className="mt-8 bg-gradient-to-r from-orange-50 to-red-50 backdrop-blur-sm rounded-2xl p-6 border border-orange-200/50">
          <div className="flex items-center justify-center space-x-3 mb-2">
            <RefreshCw className="w-5 h-5 text-orange-600 animate-spin" />
            <span className="font-bold text-orange-800">Estimated Recovery Time</span>
          </div>
          <p className="text-orange-700 text-lg font-semibold">2-5 minutes</p>
          <p className="text-orange-600 text-sm mt-1">We're working to restore service as quickly as possible</p>
        </div>
      </div>
    </div>
  )
}