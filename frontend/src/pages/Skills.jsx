import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, X, BookOpen, CheckCircle, Sliders } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { useAuth } from '../hooks/useAuth'
import { skillsAPI } from '../services/api'
import { notify } from '../utils/notifications'

export function Skills() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [userSkills, setUserSkills] = useState([])
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [isMobilePanelOpen, setIsMobilePanelOpen] = useState(false)

  const { user, refreshUser } = useAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  // Fetch all skills
  const { data: allSkills, isLoading } = useQuery({
    queryKey: ['skills'],
    queryFn: () => skillsAPI.getAll()
  })

  // Update user skills mutation
  const updateSkillsMutation = useMutation({
    mutationFn: skillsAPI.updateUserSkills,
    onSuccess: async () => {
      // Invalidate React Query caches
      queryClient.invalidateQueries(['user-profile'])
      queryClient.invalidateQueries(['career-matches'])
      queryClient.invalidateQueries(['job-matches'])

      // Refresh the auth context user data for immediate Dashboard update
      await refreshUser()
    }
  })

  const categories = ['All', 'Technical', 'Soft Skills', 'Creative', 'Business']

  const filteredSkills = allSkills?.filter(skill => {
    const matchesSearch = skill.skillName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || skill.category === selectedCategory
    return matchesSearch && matchesCategory
  }) || []

  const handleSkillToggle = (skill) => {
    const isSelected = userSkills.some(s => s.skillId === skill._id)

    if (isSelected) {
      // Immediate state update for instant feedback
      setUserSkills(prev => prev.filter(s => s.skillId !== skill._id))
    } else {
      setUserSkills(prev => [...prev, {
        skillId: skill._id,
        skillName: skill.skillName,
        proficiency: 'Beginner'
      }])
    }
  }

  const handleProficiencyChange = (skillId, proficiency) => {
    setUserSkills(prev => prev.map(skill =>
      skill.skillId === skillId ? { ...skill, proficiency } : skill
    ))
  }

  const handleSaveSkills = async () => {
    try {
      await updateSkillsMutation.mutateAsync(userSkills)

      // Show professional notification modal
      notify.skillsUpdated(userSkills.length)

      // Start redirect countdown
      setIsRedirecting(true)

      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/dashboard')
      }, 2000)

    } catch (error) {
      console.error('Error saving skills:', error)

      // Show error notification
      notify.saveError('skills')

      setIsRedirecting(false)
    }
  }

  // Initialize user skills from user data
  useEffect(() => {
    if (user?.skills) {
      setUserSkills(user.skills.map(skill => ({
        skillId: skill.skillId._id || skill.skillId,
        skillName: skill.skillId.skillName || skill.skillName,
        proficiency: skill.proficiency
      })))
    }
  }, [user])

  // Prevent background scroll when mobile panel is open
  useEffect(() => {
    if (isMobilePanelOpen) {
      const previous = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = previous }
    }
  }, [isMobilePanelOpen])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
        {/* Enhanced Background Elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-40 -right-32 w-80 h-80 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-pulse"></div>
          <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-purple-300 rounded-full mix-blend-multiply filter blur-2xl opacity-20"></div>
          <div className="absolute top-1/4 right-1/4 w-40 h-40 bg-pink-300 rounded-full mix-blend-multiply filter blur-2xl opacity-15"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Enhanced Loading Header */}
          <div className="mb-10">
            <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8 sm:p-10">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-500/20 rounded-full blur-2xl animate-pulse"></div>
              <div className="relative">
                <div className="h-8 w-1/2 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg animate-pulse mb-4"></div>
                <div className="h-5 w-3/4 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse"></div>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
              {/* Enhanced Loading Search */}
              <div className="mb-8 space-y-6">
                <div className="h-12 bg-gradient-to-r from-gray-200 to-gray-300 rounded-xl animate-pulse"></div>
                <div className="flex space-x-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-10 w-20 bg-gradient-to-r from-gray-200 to-gray-300 rounded-xl animate-pulse"></div>
                  ))}
                </div>
              </div>

              {/* Enhanced Loading Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-sm border-2 border-gray-200 p-6">
                    <div className="absolute -top-4 -right-4 w-16 h-16 bg-gray-200/50 rounded-full blur-xl animate-pulse"></div>
                    <div className="relative">
                      <div className="flex items-start justify-between mb-4">
                        <div className="h-6 w-2/3 bg-gradient-to-r from-gray-200 to-gray-300 rounded animate-pulse"></div>
                        <div className="w-8 h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full animate-pulse"></div>
                      </div>
                      <div className="space-y-2 mb-4">
                        <div className="h-4 w-full bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse"></div>
                        <div className="h-4 w-3/4 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse"></div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="h-6 w-16 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full animate-pulse"></div>
                        <div className="h-4 w-12 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Enhanced Loading Sidebar */}
            <div className="lg:col-span-1 hidden lg:block">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
                <div className="h-6 w-32 bg-gradient-to-r from-gray-200 to-gray-300 rounded animate-pulse mb-4"></div>
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-xl animate-pulse"></div>
                  ))}
                </div>
                <div className="h-12 bg-gradient-to-r from-blue-200 to-blue-300 rounded-xl animate-pulse mt-6"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-purple-300 rounded-full mix-blend-multiply filter blur-2xl opacity-20"></div>
        <div className="absolute top-1/4 right-1/4 w-40 h-40 bg-pink-300 rounded-full mix-blend-multiply filter blur-2xl opacity-15"></div>
        <div className="absolute top-3/4 left-1/2 w-24 h-24 bg-indigo-300 rounded-full mix-blend-multiply filter blur-2xl opacity-10"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Hero Header */}
        <div className="mb-10">
          <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8 sm:p-10">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-yellow-400/20 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl"></div>

            <div className="relative">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
                    Manage Your Skills
                  </h1>
                  <p className="text-xl text-gray-600" style={{ lineHeight: '1.6' }}>
                    Add and organize your skills to get better career recommendations
                  </p>
                </div>
                <div className="hidden sm:flex items-center space-x-2">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              {/* Skills count indicator */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-full px-4 py-2 border border-white/30">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {userSkills.length} skills selected
                  </span>
                </div>
                {userSkills.length > 0 && (
                  <div className="flex items-center space-x-2 bg-green-50/80 backdrop-blur-sm rounded-full px-4 py-2 border border-green-200/50">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-green-700">Ready to save</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Skills Selection */}
          <div className="lg:col-span-3">
            {/* Enhanced Search and Filters */}
            <div className="mb-8 space-y-6">
              {/* Search Input */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search skills by name or description..."
                  aria-label="Search skills"
                  className="w-full px-4 py-4 pl-12 bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 shadow-sm transition-all duration-200 hover:shadow-md"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors" />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Filter Buttons */}
              <div className="flex flex-wrap gap-3">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-lg ${selectedCategory === category
                      ? 'bg-blue-600 text-white shadow-lg ring-2 ring-blue-600/20'
                      : 'bg-white/80 backdrop-blur-sm text-gray-700 border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 shadow-sm'
                      }`}
                  >
                    {category}
                    {category === 'All' && (
                      <span className="ml-2 text-xs opacity-75">
                        ({filteredSkills.length})
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Search Results Info */}
              {searchTerm && (
                <div className="flex items-center justify-between bg-blue-50/50 backdrop-blur-sm border border-blue-200/50 rounded-xl px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <Search className="w-4 h-4 text-blue-600" />
                    <span className="text-sm text-blue-800">
                      Found {filteredSkills.length} skills matching "{searchTerm}"
                    </span>
                  </div>
                  <button
                    onClick={() => setSearchTerm('')}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                  >
                    Clear search
                  </button>
                </div>
              )}
            </div>

            {/* Enhanced Skills Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSkills.map((skill) => {
                const isSelected = userSkills.some(s => s.skillId === skill._id)

                return (
                  <div
                    key={skill._id}
                    className="group"
                  >
                    <div
                      className={`relative cursor-pointer transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl ${isSelected
                        ? 'ring-2 ring-blue-500 shadow-lg'
                        : 'hover:shadow-lg'
                        }`}
                      onClick={() => handleSkillToggle(skill)}
                    >
                      <div className={`relative overflow-hidden rounded-2xl border-2 transition-all duration-300 ${isSelected
                        ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200'
                        : 'bg-white/80 backdrop-blur-sm border-gray-200 hover:border-blue-300 hover:bg-blue-50/30'
                        }`}>

                        {/* Card decorative elements */}
                        <div className={`absolute -top-4 -right-4 w-16 h-16 rounded-full blur-xl transition-opacity duration-300 ${isSelected
                          ? 'bg-blue-400/20 opacity-100'
                          : 'bg-gray-300/10 opacity-0 group-hover:opacity-100'
                          }`}></div>

                        <div className="relative p-6">
                          {/* Header with title and selection indicator */}
                          <div className="flex items-start justify-between mb-4">
                            <h3 className="font-bold text-lg text-gray-900 leading-tight pr-2">
                              {skill.skillName}
                            </h3>
                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isSelected
                              ? 'bg-blue-600 shadow-lg'
                              : 'bg-gray-100 group-hover:bg-blue-100'
                              }`}>
                              {isSelected ? (
                                <CheckCircle className="w-5 h-5 text-white" />
                              ) : (
                                <Plus className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors duration-300" />
                              )}
                            </div>
                          </div>

                          {/* Description */}
                          <p className="text-sm text-gray-600 mb-4 leading-relaxed line-clamp-2">
                            {skill.description}
                          </p>

                          {/* Metadata row */}
                          <div className="flex items-center justify-between mb-3">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors duration-300 ${isSelected
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-700 group-hover:bg-blue-50 group-hover:text-blue-700'
                              }`}>
                              {skill.category}
                            </span>
                            <span className={`text-xs font-medium transition-colors duration-300 ${skill.difficulty === 'Beginner' ? 'text-green-600' :
                              skill.difficulty === 'Intermediate' ? 'text-yellow-600' :
                                'text-red-600'
                              }`}>
                              {skill.difficulty}
                            </span>
                          </div>

                          {/* Learning time indicator */}
                          {skill.estimatedLearningTime && (
                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                              <span>{skill.estimatedLearningTime}</span>
                            </div>
                          )}

                          {/* Selection overlay */}
                          {isSelected && (
                            <div className="absolute inset-0 bg-blue-600/5 rounded-2xl pointer-events-none"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Empty state */}
            {filteredSkills.length === 0 && (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No skills found</h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm
                    ? `No skills match "${searchTerm}" in the ${selectedCategory} category.`
                    : `No skills available in the ${selectedCategory} category.`
                  }
                </p>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
                  >
                    Clear search to see all skills
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Enhanced Selected Skills Sidebar (Desktop/Large screens) */}
          <div className="lg:col-span-1 hidden lg:block">
            <div className="lg:sticky lg:top-8 lg:max-h-[75vh] bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
              {/* Enhanced Header */}
              <div className="relative p-6 pb-4 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 border-b border-gray-200/50">
                <div className="absolute -top-4 -right-4 w-16 h-16 bg-blue-400/10 rounded-full blur-xl"></div>
                <div className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-bold text-gray-900">Selected Skills</h3>
                    <div className="flex items-center space-x-2">
                      <div className="bg-blue-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                        {userSkills.length}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    Manage your skill proficiency levels
                  </p>
                </div>
              </div>

              {/* Enhanced Content */}
              <div className="flex flex-col max-h-[60vh]">
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {userSkills.length > 0 ? (
                    <>
                      {userSkills.map((skill) => (
                        <div key={skill.skillId} className="group relative bg-gradient-to-r from-gray-50 to-blue-50/30 border-2 border-gray-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-md transition-all duration-200">
                          {/* Skill header */}
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-semibold text-sm text-gray-900 leading-tight pr-2">
                              {skill.skillName}
                            </span>
                            <button
                              onClick={() => handleSkillToggle({ _id: skill.skillId })}
                              className="flex-shrink-0 w-6 h-6 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center text-red-500 hover:text-red-600 transition-all duration-200 opacity-0 group-hover:opacity-100"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Proficiency selector */}
                          <select
                            value={skill.proficiency}
                            onChange={(e) => handleProficiencyChange(skill.skillId, e.target.value)}
                            className="w-full text-sm bg-white border-2 border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                          >
                            <option value="Beginner">🌱 Beginner</option>
                            <option value="Intermediate">🚀 Intermediate</option>
                            <option value="Advanced">⭐ Advanced</option>
                          </select>
                        </div>
                      ))}
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="w-8 h-8 text-blue-600" />
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-2">No skills selected</h4>
                      <p className="text-gray-500 text-sm leading-relaxed">
                        Select skills from the list to get started with your profile
                      </p>
                    </div>
                  )}
                </div>

                {/* Enhanced Save Button */}
                <div className="sticky bottom-0 bg-gradient-to-t from-white via-white to-transparent pt-6 pb-2">
                  <button
                    onClick={handleSaveSkills}
                    disabled={updateSkillsMutation.isLoading || isRedirecting}
                    className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${updateSkillsMutation.isLoading || isRedirecting
                      ? 'bg-gray-400 cursor-not-allowed'
                      : userSkills.length === 0
                        ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg'
                        : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg'
                      }`}
                    aria-label="Save selected skills"
                    title="Save selected skills"
                    data-testid="save-skills-button"
                  >
                    <div className="flex items-center justify-center space-x-2">
                      {updateSkillsMutation.isLoading || isRedirecting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-5 h-5" />
                          <span>
                            {userSkills.length === 0 ? 'Clear All Skills' : `Save ${userSkills.length} Skills`}
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Mobile Interface */}
        <div className="lg:hidden">
          {/* Enhanced Floating Action Button */}
          <button
            onClick={() => setIsMobilePanelOpen(true)}
            className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-full shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300 p-4 flex items-center space-x-3"
            aria-label="Open selected skills"
          >
            <Sliders className="w-5 h-5" />
            <span className="font-semibold">Selected ({userSkills.length})</span>
            {userSkills.length > 0 && (
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            )}
          </button>

          {/* Enhanced Mobile Bottom Sheet */}
          {isMobilePanelOpen && (
            <>
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
                onClick={() => setIsMobilePanelOpen(false)}
              />
              <div
                className="fixed inset-x-0 bottom-0 z-50 bg-white/95 backdrop-blur-lg rounded-t-3xl shadow-2xl border-t border-gray-200/50 p-6 pb-[max(env(safe-area-inset-bottom),24px)] max-h-[85vh] flex flex-col overscroll-contain transform transition-transform duration-300"
                role="dialog"
                aria-modal="true"
                aria-label="Selected skills"
              >
                {/* Enhanced Drag Handle */}
                <div className="flex items-center justify-center mb-4">
                  <div className="h-1.5 w-16 bg-gray-300 rounded-full" />
                </div>

                {/* Enhanced Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">Selected Skills</h3>
                      <p className="text-sm text-gray-600">{userSkills.length} skills selected</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsMobilePanelOpen(false)}
                    className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-700 transition-all duration-200"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Enhanced Mobile Content */}
                <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                  {userSkills.length > 0 ? (
                    userSkills.map((skill) => (
                      <div key={skill.skillId} className="group relative bg-gradient-to-r from-gray-50 to-blue-50/30 border-2 border-gray-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-md transition-all duration-200">
                        {/* Mobile skill header */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-semibold text-gray-900 leading-tight pr-2">
                            {skill.skillName}
                          </span>
                          <button
                            onClick={() => handleSkillToggle({ _id: skill.skillId })}
                            className="flex-shrink-0 w-7 h-7 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center text-red-500 hover:text-red-600 transition-all duration-200"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Mobile proficiency selector */}
                        <select
                          value={skill.proficiency}
                          onChange={(e) => handleProficiencyChange(skill.skillId, e.target.value)}
                          className="w-full bg-white border-2 border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                        >
                          <option value="Beginner">🌱 Beginner</option>
                          <option value="Intermediate">🚀 Intermediate</option>
                          <option value="Advanced">⭐ Advanced</option>
                        </select>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="w-10 h-10 text-blue-600" />
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-2">No skills selected</h4>
                      <p className="text-gray-500 text-sm leading-relaxed">
                        Select skills from the main list to get started
                      </p>
                    </div>
                  )}
                </div>

                {/* Enhanced Mobile Save Button */}
                <div className="pt-6 border-t border-gray-200/50">
                  <button
                    onClick={handleSaveSkills}
                    disabled={updateSkillsMutation.isLoading || isRedirecting}
                    className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${updateSkillsMutation.isLoading || isRedirecting
                      ? 'bg-gray-400 cursor-not-allowed'
                      : userSkills.length === 0
                        ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg'
                        : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg'
                      }`}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      {updateSkillsMutation.isLoading || isRedirecting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-5 h-5" />
                          <span>
                            {userSkills.length === 0 ? 'Clear All Skills' : `Save ${userSkills.length} Skills`}
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}