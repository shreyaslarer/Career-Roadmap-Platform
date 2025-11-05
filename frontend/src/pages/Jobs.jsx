import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { jobsAPI, authAPI } from '../services/api'
import { notify } from '../utils/notifications'
import { 
  Search, MapPin, Briefcase, Clock, ExternalLink, 
  Filter, Zap, Target, Building2, Calendar, 
  TrendingUp, Users, Globe, ChevronRight, Star,
  RefreshCw, Database, Wifi, CheckCircle2
} from 'lucide-react'

// Client-side dedupe helpers to ensure zero duplicates are shown
function normalizeLink(url) {
  if (!url) return ''
  const str = String(url).trim()
  const noHash = str.split('#')[0]
  const noQuery = noHash.split('?')[0]
  return noQuery.replace(/\/+$/, '').toLowerCase()
}

function jobSignature(j) {
  const title = (j?.title || '').trim().toLowerCase()
  const company = (j?.company || '').trim().toLowerCase()
  const day = j?.postedDate ? new Date(j.postedDate).toISOString().slice(0,10) : ''
  const composite = title && company ? `${title}|${company}|${day}` : ''
  const linkSig = normalizeLink(j?.applyLink || '')
  return composite || linkSig || `${title}|${company}`
}

function dedupeJobs(list) {
  const seen = new Set()
  const out = []
  for (const j of Array.isArray(list) ? list : []) {
    const sig = jobSignature(j)
    if (seen.has(sig)) continue
    seen.add(sig)
    out.push(j)
  }
  return out
}

export function Jobs() {
  const [keywords, setKeywords] = useState('')
  const [location, setLocation] = useState('')
  const [remote, setRemote] = useState(false)
  const [jobType, setJobType] = useState('')
  const [page, setPage] = useState(1)
  const [limit] = useState(10)

  const [jobs, setJobs] = useState([])
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [matching, setMatching] = useState(false)
  const [liveMode, setLiveMode] = useState(false)
  const [liveHasNext, setLiveHasNext] = useState(false)
  const [liveHasPrev, setLiveHasPrev] = useState(false)

  const filters = useMemo(() => ({ jobType: jobType || undefined, location: location || undefined }), [jobType, location])

  const loadJobs = async (p = page) => {
    try {
      setLoading(true)
      setError('')
      const data = await jobsAPI.getAll({ page: p, limit, ...filters })
      setJobs(dedupeJobs(data.jobs || []))
      setTotalPages(data.totalPages || 1)
      setPage(Number(data.currentPage || p))
      setLiveMode(false)
      setLiveHasNext(false)
      setLiveHasPrev(false)
    } catch (e) {
      notify.error(e?.response?.data?.message || e.message || 'Failed to load jobs', {
        title: 'Jobs Loading Failed ❌',
        description: 'Unable to fetch job listings. Please try again.'
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchFindworkPage = async (p) => {
    try {
      setLoading(true)
      setError('')
      const resp = await jobsAPI.fetchFindwork({
        keywords: keywords || undefined,
        location: location || undefined,
        remote,
        jobType: jobType || undefined,
        page: p,
        save: false
      })
      setJobs(dedupeJobs(resp?.jobs || []))
      setTotalPages(1)
      setPage(p)
      setLiveMode(true)
      setLiveHasNext(Boolean(resp?.next))
      setLiveHasPrev(Boolean(resp?.previous))
    } catch (e) {
      notify.error(e?.response?.data?.message || e.message || 'Failed to fetch from Findwork', {
        title: 'Live Jobs Failed ❌',
        description: 'Unable to fetch live job listings. Please try again.'
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Load real-time Findwork jobs by default
    onFetchFindwork()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobType, location])

  const onFetchFindwork = async () => {
    try {
      setLoading(true)
      setError('')
      const resp = await jobsAPI.fetchFindwork({
        keywords: keywords || undefined,
        location: location || undefined,
        remote,
        jobType: jobType || undefined,
        page: 1,
        save: false
      })
      setJobs(dedupeJobs(resp?.jobs || []))
      setTotalPages(1)
      setPage(1)
      setLiveMode(true)
      setLiveHasNext(Boolean(resp?.next))
      setLiveHasPrev(Boolean(resp?.previous))
    } catch (e) {
      notify.error(e?.response?.data?.message || e.message || 'Failed to fetch from Findwork', {
        title: 'Live Jobs Failed ❌',
        description: 'Unable to fetch live job listings. Please try again.'
      })
    } finally {
      setLoading(false)
    }
  }

  const onMatchMySkills = async () => {
    try {
      setMatching(true)
      setError('')
      const profile = await authAPI.getProfile()
      // Extract skill names if populated, otherwise fall back to string values
      const userSkills = (profile?.skills || [])
        .map(s => s?.skillId?.skillName || s?.skillName || s)
        .filter(Boolean)
      const matched = await jobsAPI.getMatches(userSkills, { jobType: jobType || undefined, location: location || undefined })
      setJobs(dedupeJobs(matched || []))
      setTotalPages(1)
      setPage(1)
    } catch (e) {
      notify.error(e?.response?.data?.message || e.message || 'Failed to get matches', {
        title: 'Skill Matching Failed ❌',
        description: 'Unable to match jobs with your skills. Please try again.'
      })
    } finally {
      setMatching(false)
    }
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
        {/* Enhanced Header */}
        <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8 mb-8">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-yellow-400/20 rounded-full blur-2xl"></div>
          
          <div className="relative">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold text-gray-900">Job Opportunities</h1>
                    <p className="text-xl text-gray-600 mt-1">Discover your next career move</p>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed max-w-2xl">
                  Find jobs and internships that match your skills. Search through thousands of opportunities 
                  from top companies or get personalized recommendations based on your profile.
                </p>
              </div>
              
              <div className="hidden lg:flex items-center space-x-4">
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-2">
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                  <div className="text-sm font-medium text-gray-700">Live Jobs</div>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-2">
                    <Target className="w-8 h-8 text-blue-600" />
                  </div>
                  <div className="text-sm font-medium text-gray-700">Skill Match</div>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mb-2">
                    <Zap className="w-8 h-8 text-purple-600" />
                  </div>
                  <div className="text-sm font-medium text-gray-700">Real-time</div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                <div className="flex items-center space-x-2">
                  <Briefcase className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {jobs.length} Jobs Found
                  </span>
                </div>
              </div>
              
              <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                <div className="flex items-center space-x-2">
                  <Globe className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {liveMode ? 'Live Feed' : 'Database'}
                  </span>
                </div>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-medium text-gray-700">
                    All Levels
                  </span>
                </div>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-orange-600" />
                  <span className="text-sm font-medium text-gray-700">
                    Updated Live
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Search & Filters */}
        <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-6 mb-8">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-50/50 via-white/50 to-blue-50/50"></div>
          
          <div className="relative">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-gray-600 to-gray-700 rounded-xl flex items-center justify-center">
                <Filter className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Search & Filter Jobs</h2>
                <p className="text-gray-600 text-sm">Find opportunities that match your preferences</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
              {/* Keywords Input */}
              <div className="lg:col-span-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Keywords</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="React, Node.js, Python..."
                    value={keywords}
                    onChange={e => setKeywords(e.target.value)}
                  />
                </div>
              </div>

              {/* Location Input */}
              <div className="lg:col-span-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Remote, New York, London..."
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                  />
                </div>
              </div>

              {/* Job Type Select */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select 
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none"
                    value={jobType} 
                    onChange={e => setJobType(e.target.value)}
                  >
                    <option value="">Any type</option>
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Internship</option>
                    <option>Contract</option>
                    <option>Freelance</option>
                  </select>
                </div>
              </div>

              {/* Remote Toggle */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Remote Work</label>
                <label className="flex items-center h-11 px-4 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm cursor-pointer hover:bg-white/90 transition-all duration-200">
                  <input 
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" 
                    type="checkbox" 
                    checked={remote} 
                    onChange={e => setRemote(e.target.checked)} 
                  />
                  <span className="ml-2 text-sm text-gray-700 font-medium">Remote only</span>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 justify-between items-center">
              <div className="flex flex-wrap gap-3">
                <Button 
                  onClick={() => loadJobs(1)} 
                  variant="outline" 
                  className="flex items-center space-x-2 bg-white/80 hover:bg-white border-gray-200 hover:border-gray-300"
                >
                  <Database className="w-4 h-4" />
                  <span>Saved Jobs</span>
                </Button>
                
                <Button 
                  onClick={onFetchFindwork} 
                  loading={loading}
                  className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh Live Jobs</span>
                </Button>
              </div>

              <Button 
                onClick={onMatchMySkills} 
                loading={matching}
                variant="secondary"
                className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white border-0"
              >
                <Target className={`w-4 h-4 ${matching ? 'animate-pulse' : ''}`} />
                <span>Match My Skills</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-gray-900">Job Results</h2>
            <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-sm font-medium ${
              liveMode 
                ? 'bg-green-100 text-green-800 border border-green-200' 
                : 'bg-blue-100 text-blue-800 border border-blue-200'
            }`}>
              {liveMode ? (
                <>
                  <Wifi className="w-4 h-4" />
                  <span>Live from Findwork API</span>
                </>
              ) : (
                <>
                  <Database className="w-4 h-4" />
                  <span>From Database</span>
                </>
              )}
            </div>
          </div>
          
          <div className="text-sm text-gray-600">
            {loading ? (
              <div className="flex items-center space-x-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Loading...</span>
              </div>
            ) : (
              <span>{jobs.length} jobs found</span>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 relative overflow-hidden rounded-2xl bg-red-50/80 backdrop-blur-sm border border-red-200/60 p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <ExternalLink className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <h3 className="font-medium text-red-900">Error Loading Jobs</h3>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Job Results */}
        <div className="grid grid-cols-1 gap-6">
          {loading && !jobs.length ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
                <p className="text-gray-600">Loading amazing opportunities...</p>
              </div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
              <p className="text-gray-600 mb-4">Try adjusting your search criteria or refresh for new opportunities</p>
              <Button onClick={onFetchFindwork} className="bg-gradient-to-r from-blue-600 to-purple-600">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh Jobs
              </Button>
            </div>
          ) : (
            jobs.map(job => (
              <div key={job._id || jobSignature(job)} className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/3 via-purple-600/3 to-pink-600/3"></div>
                
                <div className="relative p-6">
                  {/* Job Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                          <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                            {job.title}
                          </h3>
                          <div className="flex items-center space-x-3 text-gray-600 mb-3">
                            <span className="font-semibold text-gray-800">{job.company}</span>
                            {job.location && (
                              <>
                                <span>•</span>
                                <div className="flex items-center space-x-1">
                                  <MapPin className="w-4 h-4" />
                                  <span>{job.location}</span>
                                </div>
                              </>
                            )}
                            <span>•</span>
                            <div className="flex items-center space-x-1">
                              <Briefcase className="w-4 h-4" />
                              <span>{job.jobType}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {typeof job.matchScore === 'number' && (
                      <div className="flex items-center space-x-2 bg-green-100 text-green-800 px-3 py-1.5 rounded-full text-sm font-medium">
                        <Star className="w-4 h-4" />
                        <span>{job.matchScore}% Match</span>
                      </div>
                    )}
                  </div>

                  {/* Job Description */}
                  <div className="mb-4">
                    <p className="text-gray-700 line-clamp-3 leading-relaxed">{job.description}</p>
                  </div>

                  {/* Skills */}
                  {Array.isArray(job.requiredSkills) && job.requiredSkills.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center">
                        <CheckCircle2 className="w-4 h-4 mr-1 text-blue-600" />
                        Required Skills
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {job.requiredSkills.slice(0, 6).map((skill, index) => (
                          <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium">
                            {skill}
                          </span>
                        ))}
                        {job.requiredSkills.length > 6 && (
                          <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium">
                            +{job.requiredSkills.length - 6} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Job Meta & Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {job.source && (
                        <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                          {job.source}
                        </span>
                      )}
                      {job.postedDate && (
                        <div className="flex items-center space-x-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                          <Calendar className="w-3 h-3" />
                          <span>Posted {new Date(job.postedDate).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                    
                    {job.applyLink && (
                      <a 
                        href={job.applyLink} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105 shadow-lg"
                      >
                        <span>Apply Now</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Enhanced Pagination */}
        {jobs.length > 0 && (
          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="outline"
              disabled={loading || page <= 1 || (liveMode ? !liveHasPrev : false)}
              onClick={() => (liveMode ? fetchFindworkPage(page - 1) : loadJobs(page - 1))}
              className="flex items-center space-x-2 bg-white/80 hover:bg-white border-gray-200 hover:border-gray-300"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              <span>Previous</span>
            </Button>
            
            <div className="flex items-center space-x-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/30">
                <span className="text-sm font-medium text-gray-700">
                  {liveMode ? `Page ${page} (live)` : `Page ${page} of ${totalPages}`}
                </span>
              </div>
            </div>
            
            <Button
              variant="outline"
              disabled={loading || (liveMode ? !liveHasNext : page >= totalPages)}
              onClick={() => (liveMode ? fetchFindworkPage(page + 1) : loadJobs(page + 1))}
              className="flex items-center space-x-2 bg-white/80 hover:bg-white border-gray-200 hover:border-gray-300"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}