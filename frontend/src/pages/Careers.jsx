import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, Sliders, Briefcase, TrendingUp, X, Filter, Target, DollarSign, Building, Users } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { careersAPI } from '../services/api'
import { useAuth } from '../hooks/useAuth'

export function Careers() {
  const [searchParams] = useSearchParams()
  const matchedOnly = searchParams.get('matched') === '1'
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [experienceLevel, setExperienceLevel] = useState('')
  const [marketDemand, setMarketDemand] = useState('')
  const [industry, setIndustry] = useState('')
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)

  // Prevent background scroll when mobile filters are open
  useEffect(() => {
    if (isFiltersOpen) {
      const prev = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = prev }
    }
  }, [isFiltersOpen])

  const queryParams = useMemo(() => ({
    search: searchTerm || undefined,
    experienceLevel: experienceLevel || undefined,
    marketDemand: marketDemand || undefined,
    industry: industry || undefined,
    limit: 200
  }), [searchTerm, experienceLevel, marketDemand, industry])

  const { data: allCareers = [], isLoading: allLoading } = useQuery({
    queryKey: ['careers', queryParams],
    queryFn: () => careersAPI.getAll(queryParams),
    enabled: !matchedOnly
  })

  // Matched careers (when navigated from Dashboard "View All")
  const { data: matchedData = [], isLoading: matchesLoading } = useQuery({
    queryKey: ['career-matches-list', user?.skills],
    queryFn: () => {
      if (!user?.skills?.length) return []
      // Send full skill objects with proficiency levels for better matching
      const userSkills = user.skills
        .map(skill => ({
          skillId: skill?.skillId?._id ?? skill?.skillId ?? skill?._id,
          proficiency: skill?.proficiency ?? 'Beginner'
        }))
        .filter(skill => skill.skillId)
      
      return careersAPI.getMatches(userSkills)
    },
    enabled: matchedOnly && !!user?.skills?.length
  })

  const isLoading = matchedOnly ? matchesLoading : allLoading

  const careers = useMemo(() => {
    if (!matchedOnly) return allCareers
    
    // For matched careers, we need to preserve the match data
    let filteredMatches = matchedData
    
    // Apply client-side search/filters to matched list to preserve UX
    if (searchTerm) {
      const re = new RegExp(searchTerm, 'i')
      filteredMatches = filteredMatches.filter(m => 
        re.test(m.career.careerName) || re.test(m.career.description || '')
      )
    }
    if (experienceLevel) {
      filteredMatches = filteredMatches.filter(m => m.career.experienceLevel === experienceLevel)
    }
    if (marketDemand) {
      filteredMatches = filteredMatches.filter(m => m.career.marketDemand === marketDemand)
    }
    if (industry) {
      const q = industry.toLowerCase()
      filteredMatches = filteredMatches.filter(m => 
        Array.isArray(m.career.industries) && 
        m.career.industries.some(ind => ind.toLowerCase().includes(q))
      )
    }
    
    return filteredMatches.map(m => m.career)
  }, [matchedOnly, matchedData, allCareers, searchTerm, experienceLevel, marketDemand, industry])

  // Get filtered match data for displaying match percentages
  const filteredMatchData = useMemo(() => {
    if (!matchedOnly) return []
    
    let filteredMatches = matchedData
    
    if (searchTerm) {
      const re = new RegExp(searchTerm, 'i')
      filteredMatches = filteredMatches.filter(m => 
        re.test(m.career.careerName) || re.test(m.career.description || '')
      )
    }
    if (experienceLevel) {
      filteredMatches = filteredMatches.filter(m => m.career.experienceLevel === experienceLevel)
    }
    if (marketDemand) {
      filteredMatches = filteredMatches.filter(m => m.career.marketDemand === marketDemand)
    }
    if (industry) {
      const q = industry.toLowerCase()
      filteredMatches = filteredMatches.filter(m => 
        Array.isArray(m.career.industries) && 
        m.career.industries.some(ind => ind.toLowerCase().includes(q))
      )
    }
    
    return filteredMatches
  }, [matchedOnly, matchedData, searchTerm, experienceLevel, marketDemand, industry])

  const clearFilters = () => {
    setExperienceLevel('')
    setMarketDemand('')
    setIndustry('')
  }

  const activeFiltersCount = [experienceLevel, marketDemand, industry].filter(Boolean).length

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
                    {matchedOnly ? 'Your Career Matches' : 'Career Opportunities'}
                  </h1>
                  <p className="text-xl text-gray-600" style={{ lineHeight: '1.6' }}>
                    {matchedOnly 
                      ? 'Careers that match your current skills and experience'
                      : 'Explore career paths and discover opportunities that align with your goals'
                    }
                  </p>
                </div>
                <div className="hidden sm:flex items-center space-x-2">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              {/* Stats indicator */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-full px-4 py-2 border border-white/30">
                  <Briefcase className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {isLoading ? 'Loading...' : `${careers.length} careers available`}
                  </span>
                </div>
                {matchedOnly && (
                  <div className="flex items-center space-x-2 bg-green-50/80 backdrop-blur-sm rounded-full px-4 py-2 border border-green-200/50">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-green-700">Personalized matches</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Search and Filters */}
        <div className="mb-8 space-y-6">
          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search careers by name, description, or industry..."
              aria-label="Search careers"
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

          {/* Desktop Filter Buttons */}
          <div className="hidden lg:flex flex-wrap gap-3">
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-lg bg-white/80 backdrop-blur-sm text-gray-700 border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Filter by experience level"
            >
              <option value="">All Experience Levels</option>
              <option value="Entry Level">Entry Level</option>
              <option value="Mid Level">Mid Level</option>
              <option value="Senior Level">Senior Level</option>
              <option value="Executive">Executive</option>
            </select>

            <select
              value={marketDemand}
              onChange={(e) => setMarketDemand(e.target.value)}
              className="px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-lg bg-white/80 backdrop-blur-sm text-gray-700 border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Filter by market demand"
            >
              <option value="">All Market Demand</option>
              <option value="Very High">Very High Demand</option>
              <option value="High">High Demand</option>
              <option value="Medium">Medium Demand</option>
              <option value="Low">Low Demand</option>
            </select>

            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="Filter by industry..."
              className="px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-lg bg-white/80 backdrop-blur-sm text-gray-700 border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500"
              aria-label="Filter by industry"
            />

            {activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                className="px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-lg bg-red-50 text-red-700 border-2 border-red-200 hover:border-red-300 hover:bg-red-100 shadow-sm"
              >
                Clear Filters ({activeFiltersCount})
              </button>
            )}
          </div>

          {/* Mobile filter toggle */}
          <div className="lg:hidden flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {careers.length} careers found
            </div>
            <button
              onClick={() => setIsFiltersOpen(true)}
              className="inline-flex items-center px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-lg bg-white/80 backdrop-blur-sm text-gray-700 border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 shadow-sm"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {activeFiltersCount > 0 && (
                <span className="ml-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          {/* Search Results Info */}
          {searchTerm && (
            <div className="flex items-center justify-between bg-blue-50/50 backdrop-blur-sm border border-blue-200/50 rounded-xl px-4 py-3">
              <div className="flex items-center space-x-2">
                <Search className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-blue-800">
                  Found {careers.length} careers matching "{searchTerm}"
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

        {/* Enhanced Career Cards */}
        {isLoading ? (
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
        ) : careers.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No careers found</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm
                ? `No careers match "${searchTerm}" with the current filters.`
                : 'No careers available with the current filters.'
              }
            </p>
            {(searchTerm || activeFiltersCount > 0) && (
              <button
                onClick={() => {
                  setSearchTerm('')
                  clearFilters()
                }}
                className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
              >
                Clear all filters to see all careers
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
            {careers.map((c, index) => {
              const getDemandColor = (demand) => {
                switch (demand) {
                  case 'Very High': return 'bg-green-100 text-green-800 border-green-200'
                  case 'High': return 'bg-blue-100 text-blue-800 border-blue-200'
                  case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
                  case 'Low': return 'bg-gray-100 text-gray-800 border-gray-200'
                  default: return 'bg-gray-100 text-gray-800 border-gray-200'
                }
              }

              // Get match data if this is from matched careers
              const matchData = matchedOnly ? filteredMatchData[index] : null
              const matchPercentage = matchData?.matchPercentage || 0

              return (
                <div key={c._id} className="group h-full">
                  <div className="relative cursor-pointer transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl h-full">
                    <Link to={`/careers/${c._id}`} className="block h-full">
                      <div className="relative overflow-hidden rounded-2xl border-2 transition-all duration-300 bg-white/80 backdrop-blur-sm border-gray-200 hover:border-blue-300 hover:bg-blue-50/30 h-full flex flex-col">
                      
                      {/* Card decorative elements */}
                      <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full blur-xl transition-opacity duration-300 bg-gray-300/10 opacity-0 group-hover:opacity-100"></div>

                      <div className="relative p-6 flex flex-col h-full">
                        {/* Header with title and badges */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3 flex-1 min-w-0">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                              <Briefcase className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-lg text-gray-900 leading-tight">
                                {c.careerName}
                              </h3>
                              {matchedOnly && matchPercentage > 0 && (
                                <div className="flex items-center space-x-2 mt-1">
                                  <Target className="w-4 h-4 text-green-600" />
                                  <span className="text-sm font-semibold text-green-700">
                                    {matchPercentage}% Match
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col space-y-2 flex-shrink-0 ml-2">
                            {matchedOnly && matchPercentage > 0 && (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-200">
                                {matchPercentage >= 80 ? 'Excellent Match' : matchPercentage >= 60 ? 'Good Match' : 'Partial Match'}
                              </span>
                            )}
                            {c.marketDemand && (
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getDemandColor(c.marketDemand)}`}>
                                {c.marketDemand}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Description */}
                        {c.description && (
                          <p className="text-sm text-gray-600 mb-4 leading-relaxed line-clamp-2">
                            {c.description}
                          </p>
                        )}

                        {/* Experience Level and Industries */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {c.experienceLevel && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                              <Users className="w-3 h-3 mr-1" />
                              {c.experienceLevel}
                            </span>
                          )}
                          {Array.isArray(c.industries) && c.industries.slice(0, 2).map((ind) => (
                            <span key={ind} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                              <Building className="w-3 h-3 mr-1" />
                              {ind}
                            </span>
                          ))}
                          {Array.isArray(c.industries) && c.industries.length > 2 && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                              +{c.industries.length - 2} more
                            </span>
                          )}
                        </div>

                        {/* Salary and Growth Info */}
                        <div className="space-y-2 flex-grow">
                          {c.avgSalary?.min != null && c.avgSalary?.max != null && (
                            <div className="flex items-center space-x-2 text-sm">
                              <DollarSign className="w-4 h-4 text-green-600" />
                              <span className="font-medium text-green-700">
                                ${c.avgSalary.min.toLocaleString()} - ${c.avgSalary.max.toLocaleString()}
                              </span>
                              <span className="text-gray-500">
                                {c.avgSalary.currency || 'USD'}
                              </span>
                            </div>
                          )}
                          {c.jobGrowth && (
                            <div className="flex items-center space-x-2 text-sm">
                              <TrendingUp className="w-4 h-4 text-blue-600" />
                              <span className="text-gray-600">{c.jobGrowth}</span>
                            </div>
                          )}
                        </div>

                        {/* View Details Button - Always at bottom */}
                        <div className="mt-auto pt-4 border-t border-gray-100">
                          <Link to={`/careers/${c._id}`}>
                            <button 
                              onClick={(e) => e.stopPropagation()}
                              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center space-x-2"
                            >
                              <Briefcase className="w-4 h-4" />
                              <span>View Details</span>
                            </button>
                          </Link>
                        </div>
                      </div>
                      </div>
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Enhanced Mobile Filters Bottom Sheet */}
        {isFiltersOpen && (
          <>
            <div 
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
              onClick={() => setIsFiltersOpen(false)}
            />
            <div
              className="fixed inset-x-0 bottom-0 z-50 bg-white/95 backdrop-blur-lg rounded-t-3xl shadow-2xl border-t border-gray-200/50 p-6 pb-[max(env(safe-area-inset-bottom),24px)] max-h-[85vh] flex flex-col overscroll-contain transform transition-transform duration-300"
              role="dialog"
              aria-modal="true"
              aria-label="Career filters"
            >
              {/* Enhanced Drag Handle */}
              <div className="flex items-center justify-center mb-4">
                <div className="h-1.5 w-16 bg-gray-300 rounded-full" />
              </div>

              {/* Enhanced Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                    <Filter className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">Filter Careers</h3>
                    <p className="text-sm text-gray-600">Refine your search results</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsFiltersOpen(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>

              {/* Enhanced Filter Options */}
              <div className="flex-1 overflow-y-auto space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Experience Level</label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  >
                    <option value="">All Experience Levels</option>
                    <option value="Entry Level">Entry Level</option>
                    <option value="Mid Level">Mid Level</option>
                    <option value="Senior Level">Senior Level</option>
                    <option value="Executive">Executive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Market Demand</label>
                  <select
                    value={marketDemand}
                    onChange={(e) => setMarketDemand(e.target.value)}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  >
                    <option value="">All Market Demand</option>
                    <option value="Very High">Very High Demand</option>
                    <option value="High">High Demand</option>
                    <option value="Medium">Medium Demand</option>
                    <option value="Low">Low Demand</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Industry</label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g., Technology, Finance, Healthcare"
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500"
                  />
                </div>
              </div>

              {/* Enhanced Action Buttons */}
              <div className="pt-6 flex gap-4">
                <button
                  onClick={clearFilters}
                  className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all duration-200 transform hover:scale-105"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setIsFiltersOpen(false)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}