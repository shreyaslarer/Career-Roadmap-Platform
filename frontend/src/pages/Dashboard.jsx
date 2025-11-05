import { Link } from 'react-router-dom'

import {
  TrendingUp,
  Target,
  BookOpen,
  Briefcase,
  Award,
  Plus,
  ArrowRight
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../hooks/useAuth'
import { careersAPI, jobsAPI } from '../services/api'
import { DashboardLogo } from '../components/ui/Logo'

export function Dashboard() {
  const { user } = useAuth()

  // Fetch user's career matches
  const { data: careerMatches, isLoading: careersLoading } = useQuery({
    queryKey: ['career-matches', user?.skills],
    queryFn: () => {
      if (user?.skills?.length > 0) {
        // Send full skill objects with proficiency levels for better matching
        const userSkills = user.skills
          .map(skill => ({
            skillId: skill?.skillId?._id ?? skill?.skillId ?? skill?._id,
            proficiency: skill?.proficiency ?? 'Beginner'
          }))
          .filter(skill => skill.skillId)
        
        console.log('Sending user skills for career matching:', userSkills)
        return careersAPI.getMatches(userSkills)
      }
      return []
    },
    enabled: !!user?.skills?.length
  })

  const filteredCareerMatches = Array.isArray(careerMatches)
    ? careerMatches.filter(m => (m?.matchedSkills || 0) > 0)
    : []

  // Fetch recommended jobs
  const { data: jobMatches, isLoading: jobsLoading } = useQuery({
    queryKey: ['job-matches', user?.skills],
    queryFn: () => {
      if (user?.skills?.length > 0) {
        const skillNames = user.skills.map(s => s.skillId.skillName || s.skillName)
        return jobsAPI.getMatches(skillNames)
      }
      return []
    },
    enabled: !!user?.skills?.length
  })

  const filteredJobMatches = Array.isArray(jobMatches)
    ? jobMatches.filter(j => (j?.matchedSkills?.length || 0) > 0)
    : []

  const stats = [
    {
      title: 'Skills Added',
      value: user?.skills?.length || 0,
      icon: BookOpen,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Career Matches',
      value: filteredCareerMatches.length,
      icon: Target,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Job Opportunities',
      value: filteredJobMatches.length,
      icon: Briefcase,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'Badges Earned',
      value: user?.badges?.length || 0,
      icon: Award,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-purple-300 rounded-full mix-blend-multiply filter blur-2xl opacity-20"></div>
        <div className="absolute top-1/4 right-1/4 w-40 h-40 bg-pink-300 rounded-full mix-blend-multiply filter blur-2xl opacity-15"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-10">
          <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8 sm:p-10">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-yellow-400/20 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl"></div>
            
            <div className="relative">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
                    Welcome back, {user?.name}! 👋
                  </h1>
                  <p className="text-xl text-gray-600 mb-6" style={{ lineHeight: '1.6' }}>
                    Ready to take the next step in your career journey?
                  </p>
                </div>
                <div className="hidden sm:flex items-center space-x-2">
                  <DashboardLogo />
                </div>
              </div>
              
              <div className="flex flex-wrap gap-4">
                <Link to="/skills">
                  <button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center">
                    <Plus className="w-5 h-5 mr-2" />
                    Add Skills
                  </button>
                </Link>
                <Link to="/careers">
                  <button className="bg-white/80 backdrop-blur-sm border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center">
                    Explore Careers
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {stats.map((stat) => (
            <div key={stat.title} className="group">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/20 p-6 transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-2">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`p-4 rounded-2xl ${stat.bgColor} group-hover:scale-105 transition-transform duration-200`}>
                    <stat.icon className={`w-7 h-7 ${stat.color}`} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Skills Section */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Your Skills</h3>
                    <p className="text-gray-600" style={{ lineHeight: '1.6' }}>
                      {user?.skills?.length > 0
                        ? 'Keep building your skill set to unlock more opportunities'
                        : 'Add your skills to get personalized career recommendations'
                      }
                    </p>
                  </div>
                  <Link to="/skills">
                    <button className="bg-white/80 backdrop-blur-sm border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-xl font-semibold shadow-sm hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Skills
                    </button>
                  </Link>
                </div>
              </div>
              <div className="p-6">
                {user?.skills?.length > 0 ? (
                  <div className="flex flex-wrap gap-3">
                    {user.skills.slice(0, 8).map((skill) => (
                      <span key={skill.skillId._id || skill.skillId} className="inline-flex items-center px-4 py-2 rounded-xl bg-blue-100 text-blue-800 font-medium text-sm">
                        {skill.skillId.skillName || skill.skillName} ({skill.proficiency})
                      </span>
                    ))}
                    {user.skills.length > 8 && (
                      <span className="inline-flex items-center px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-medium text-sm border-2 border-dashed border-gray-300">
                        +{user.skills.length - 8} more
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <BookOpen className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500 mb-6 text-lg">No skills added yet</p>
                    <Link to="/skills">
                      <button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200">
                        Add Your First Skill
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Career Matches */}
            {careersLoading && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Career Matches</h3>
                  <p className="text-gray-600">Loading personalized matches...</p>
                </div>
                <div className="p-6 space-y-4">
                  {[0,1,2].map(i => (
                    <div key={i} className="p-6 border border-gray-200 rounded-xl bg-gray-50/50">
                      <div className="h-5 w-48 bg-gray-200 animate-pulse rounded-lg mb-3" />
                      <div className="h-4 w-full bg-gray-200 animate-pulse rounded-lg mb-2" />
                      <div className="h-4 w-3/4 bg-gray-200 animate-pulse rounded-lg" />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {filteredCareerMatches && filteredCareerMatches.length > 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">Career Matches</h3>
                      <p className="text-gray-600" style={{ lineHeight: '1.6' }}>
                        Careers that match your current skills
                      </p>
                    </div>
                    <Link to="/careers?matched=1">
                      <button className="bg-white/80 backdrop-blur-sm border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-xl font-semibold shadow-sm hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center">
                        View All
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </button>
                    </Link>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-6">
                    {filteredCareerMatches.slice(0, 3).map((match) => (
                      <div key={match.career._id} className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="text-xl font-bold text-gray-900 mb-2">{match.career.careerName}</h4>
                            <p className="text-gray-600 mb-3" style={{ lineHeight: '1.6' }}>{match.career.description}</p>
                            {match.salaryRange && (
                              <p className="text-sm text-green-600 font-semibold mb-3">💰 {match.salaryRange}</p>
                            )}
                            <div className="flex items-center space-x-6 text-sm text-gray-500 mb-4">
                              <span className="font-medium">{match.matchedSkills}/{match.totalRequired} skills matched</span>
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                match.statusColor === 'green' ? 'bg-green-100 text-green-800' : 
                                match.statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-800' : 
                                match.statusColor === 'blue' ? 'bg-blue-100 text-blue-800' :
                                match.statusColor === 'orange' ? 'bg-orange-100 text-orange-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {match.matchPercentage}% Match
                              </span>
                              <span className="text-xs text-gray-500">{match.status}</span>
                              {match.career.marketDemand && (
                                <span className={`text-xs px-2 py-1 rounded ${
                                  match.career.marketDemand === 'Very High' ? 'bg-green-100 text-green-700' :
                                  match.career.marketDemand === 'High' ? 'bg-blue-100 text-blue-700' :
                                  match.career.marketDemand === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {match.career.marketDemand} Demand
                                </span>
                              )}
                            </div>
                            <div className="mb-4">
                              <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all duration-500" style={{ width: `${match.matchPercentage}%` }} />
                              </div>
                            </div>
                          </div>
                          <Link to={`/careers/${match.career._id}`}>
                            <button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 ml-4">
                              View Details
                            </button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8 lg:sticky lg:top-24 self-start">
            {/* Quick Actions */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-xl font-bold text-gray-900">Quick Actions</h3>
              </div>
              <div className="p-6 space-y-3">
                <Link to="/skills" className="block">
                  <button className="w-full bg-gray-50/80 hover:bg-white border border-gray-200 hover:border-blue-300 rounded-xl p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 group">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center font-semibold text-gray-700 group-hover:text-blue-600">
                        <BookOpen className="w-5 h-5 mr-3" />
                        Manage Skills
                      </span>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-all group-hover:translate-x-1" />
                    </div>
                  </button>
                </Link>
                <Link to="/careers" className="block">
                  <button className="w-full bg-gray-50/80 hover:bg-white border border-gray-200 hover:border-blue-300 rounded-xl p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 group">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center font-semibold text-gray-700 group-hover:text-blue-600">
                        <Target className="w-5 h-5 mr-3" />
                        Explore Careers
                      </span>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-all group-hover:translate-x-1" />
                    </div>
                  </button>
                </Link>
                <Link to="/jobs" className="block">
                  <button className="w-full bg-gray-50/80 hover:bg-white border border-gray-200 hover:border-blue-300 rounded-xl p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 group">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center font-semibold text-gray-700 group-hover:text-blue-600">
                        <Briefcase className="w-5 h-5 mr-3" />
                        Browse Jobs
                      </span>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-all group-hover:translate-x-1" />
                    </div>
                  </button>
                </Link>
                <Link to="/roadmap" className="block">
                  <button className="w-full bg-gray-50/80 hover:bg-white border border-gray-200 hover:border-blue-300 rounded-xl p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 group">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center font-semibold text-gray-700 group-hover:text-blue-600">
                        <TrendingUp className="w-5 h-5 mr-3" />
                        View Roadmap
                      </span>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-all group-hover:translate-x-1" />
                    </div>
                  </button>
                </Link>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
                    <span className="text-gray-600 font-medium">Account created</span>
                  </div>
                  {user?.skills?.length > 0 && (
                    <div className="flex items-center space-x-4">
                      <div className="w-3 h-3 bg-blue-500 rounded-full shadow-sm"></div>
                      <span className="text-gray-600 font-medium">Added {user.skills.length} skills</span>
                    </div>
                  )}
                  {filteredCareerMatches?.length > 0 && (
                    <div className="flex items-center space-x-4">
                      <div className="w-3 h-3 bg-purple-500 rounded-full shadow-sm"></div>
                      <span className="text-gray-600 font-medium">Found {filteredCareerMatches.length} career matches</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}