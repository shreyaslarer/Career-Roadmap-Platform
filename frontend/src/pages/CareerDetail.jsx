import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { 
  ArrowLeft, Target, CheckCircle, X, TrendingUp, DollarSign, Building, Users, BookOpen,
  Briefcase, ExternalLink, MapPin, Clock, Search, Filter, Zap, Star, Send
} from 'lucide-react'
import { careersAPI, jobApplicationsAPI } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { Button } from '../components/ui/Button'
import { notify } from '../utils/notifications'

export function CareerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [skillAnalysis, setSkillAnalysis] = useState(null)
  const [showJobSearch, setShowJobSearch] = useState(false)
  const [jobFilters, setJobFilters] = useState({
    location: '',
    remoteOnly: false,
    experienceLevel: ''
  })

  // Fetch career details
  const { data: career, isLoading } = useQuery({
    queryKey: ['career', id],
    queryFn: () => careersAPI.getById(id),
    enabled: !!id
  })

  // Check job application eligibility
  const { data: eligibilityData, isLoading: checkingEligibility } = useQuery({
    queryKey: ['job-eligibility', id],
    queryFn: () => jobApplicationsAPI.checkEligibility(id),
    enabled: !!id && !!user && skillAnalysis?.matchPercentage >= 80
  })

  // Search jobs mutation
  const searchJobsMutation = useMutation({
    mutationFn: (filters) => jobApplicationsAPI.searchJobs(id, filters),
    onSuccess: (data) => {
      console.log('✅ Jobs found:', data.jobs.length)
      notify.success(`Found ${data.jobs.length} job opportunities!`, {
        title: 'Jobs Found! 💼'
      })
    },
    onError: (error) => {
      notify.error('Failed to search jobs. Please try again.', {
        title: 'Search Failed ❌'
      })
    }
  })

  // Apply for job mutation
  const applyJobMutation = useMutation({
    mutationFn: (jobData) => jobApplicationsAPI.applyForJob(jobData),
    onSuccess: (data) => {
      notify.success('Application recorded! Redirecting to job page...', {
        title: 'Applied Successfully! 🎉'
      })
      // Open job application link in new tab
      if (data.redirectUrl) {
        window.open(data.redirectUrl, '_blank')
      }
    },
    onError: (error) => {
      notify.error('Failed to record application.', {
        title: 'Application Failed ❌'
      })
    }
  })

  // Analyze user skills against career requirements
  useEffect(() => {
    if (career && user?.skills) {
      const userSkillIds = user.skills.map(s => s.skillId._id || s.skillId)
      const requiredSkills = career.requiredSkills || []
      
      const matchedSkills = []
      const missingSkills = []
      
      requiredSkills.forEach(reqSkill => {
        const skillId = reqSkill.skillId._id || reqSkill.skillId
        const userSkill = user.skills.find(us => 
          (us.skillId._id || us.skillId) === skillId
        )
        
        if (userSkill) {
          matchedSkills.push({
            ...reqSkill,
            userProficiency: userSkill.proficiency,
            isMatched: true
          })
        } else {
          missingSkills.push({
            ...reqSkill,
            isMatched: false
          })
        }
      })

      const matchPercentage = requiredSkills.length > 0 
        ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
        : 0

      setSkillAnalysis({
        matchedSkills,
        missingSkills,
        matchPercentage,
        totalRequired: requiredSkills.length
      })
    }
  }, [career, user])

  const handleGenerateRoadmap = () => {
    if (skillAnalysis && skillAnalysis.missingSkills.length > 0) {
      // Navigate to roadmap with career and skill gap data using state
      const roadmapData = {
        careerId: id,
        careerName: career.careerName,
        matchPercentage: skillAnalysis.matchPercentage,
        userSkills: user.skills.map(skill => ({
          skillId: skill.skillId._id || skill.skillId,
          skillName: skill.skillId.skillName || skill.skillName,
          proficiency: skill.proficiency
        })),
        missingSkills: skillAnalysis.missingSkills.map(s => ({
          skillId: s.skillId._id || s.skillId,
          skillName: s.skillId.skillName || s.skillName,
          importance: s.importance
        }))
      }
      
      // Navigate with state instead of URL parameters to avoid size limits
      navigate('/roadmap', { state: roadmapData })
    }
  }

  const handleSearchJobs = () => {
    setShowJobSearch(true)
    searchJobsMutation.mutate(jobFilters)
  }

  const handleApplyForJob = (job) => {
    const applicationData = {
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      applyLink: job.applyLink,
      careerId: id
    }
    
    applyJobMutation.mutate(applicationData)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-40 -right-32 w-80 h-80 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-pulse"></div>
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-32 bg-gray-200 rounded"></div>
            <div className="h-12 w-3/4 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!career) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Career Not Found</h2>
          <p className="text-gray-600 mb-4">The career you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/careers')}>
            Back to Careers
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-purple-300 rounded-full mix-blend-multiply filter blur-2xl opacity-20"></div>
        <div className="absolute top-1/4 right-1/4 w-40 h-40 bg-pink-300 rounded-full mix-blend-multiply filter blur-2xl opacity-15"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </button>

        {/* Career Header */}
        <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8 mb-8">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl"></div>
          
          <div className="relative">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-3">{career.careerName}</h1>
                <p className="text-xl text-gray-600 leading-relaxed">{career.description}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Target className="w-6 h-6 text-white" />
              </div>
            </div>

            {/* Career Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {career.experienceLevel && (
                <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">{career.experienceLevel}</span>
                </div>
              )}
              
              {career.marketDemand && (
                <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-700">{career.marketDemand} Demand</span>
                </div>
              )}

              {career.avgSalary && (
                <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-700">
                    ${career.avgSalary.min?.toLocaleString()} - ${career.avgSalary.max?.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Skill Analysis */}
        {skillAnalysis && (
          <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8 mb-8">
            <div className="absolute inset-0 bg-gradient-to-br from-green-600/5 via-blue-600/5 to-purple-600/5"></div>
            
            <div className="relative">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Your Skill Match</h2>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600">{skillAnalysis.matchPercentage}%</div>
                  <div className="text-sm text-gray-600">Match Rate</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all duration-500"
                    style={{ width: `${skillAnalysis.matchPercentage}%` }}
                  />
                </div>
              </div>

              {/* Skills Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Matched Skills */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                    Skills You Have ({skillAnalysis.matchedSkills.length})
                  </h3>
                  <div className="space-y-2">
                    {skillAnalysis.matchedSkills.map((skill, index) => (
                      <div key={index} className="flex items-center justify-between bg-green-50 rounded-lg p-3">
                        <span className="font-medium text-green-800">
                          {skill.skillId.skillName || skill.skillName}
                        </span>
                        <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded-full">
                          {skill.userProficiency}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Missing Skills */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <X className="w-5 h-5 text-red-600 mr-2" />
                    Skills You Need ({skillAnalysis.missingSkills.length})
                  </h3>
                  <div className="space-y-2">
                    {skillAnalysis.missingSkills.map((skill, index) => (
                      <div key={index} className="flex items-center justify-between bg-red-50 rounded-lg p-3">
                        <span className="font-medium text-red-800">
                          {skill.skillId.skillName || skill.skillName}
                        </span>
                        <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded-full">
                          {skill.importance}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              {skillAnalysis.missingSkills.length > 0 && (
                <div className="mt-8 text-center">
                  <div className="bg-blue-50 rounded-xl p-6 mb-6">
                    <h4 className="font-semibold text-blue-900 mb-2">Ready to Bridge the Gap?</h4>
                    <p className="text-blue-700 text-sm">
                      You have learned {skillAnalysis.matchedSkills.length} out of {skillAnalysis.totalRequired} required skills. 
                      Generate a personalized roadmap to learn the remaining {skillAnalysis.missingSkills.length} skills 
                      and become fully eligible for this role.
                    </p>
                  </div>
                  
                  <Button
                    onClick={handleGenerateRoadmap}
                    disabled={false}
                    className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <BookOpen className="w-5 h-5 mr-2" />
                    Generate Learning Roadmap
                  </Button>
                </div>
              )}

              {skillAnalysis.matchPercentage >= 80 && (
                <div className="mt-8">
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-green-900 mb-2 flex items-center">
                          🎉 Congratulations! You're Job-Ready!
                        </h4>
                        <p className="text-green-700">
                          With {skillAnalysis.matchPercentage}% skill match, you're qualified to apply for {career.careerName} positions.
                        </p>
                      </div>
                      <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                        <Briefcase className="w-8 h-8 text-green-600" />
                      </div>
                    </div>

                    {/* Job Search Filters */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-green-800 mb-1">Location</label>
                        <input
                          type="text"
                          placeholder="e.g., New York, Remote"
                          value={jobFilters.location}
                          onChange={(e) => setJobFilters(prev => ({ ...prev, location: e.target.value }))}
                          className="w-full px-3 py-2 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-green-800 mb-1">Experience Level</label>
                        <select
                          value={jobFilters.experienceLevel}
                          onChange={(e) => setJobFilters(prev => ({ ...prev, experienceLevel: e.target.value }))}
                          className="w-full px-3 py-2 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                          <option value="">Any Level</option>
                          <option value="entry level">Entry Level</option>
                          <option value="mid level">Mid Level</option>
                          <option value="senior">Senior Level</option>
                        </select>
                      </div>

                      <div className="flex items-end">
                        <label className="flex items-center space-x-2 text-sm font-medium text-green-800">
                          <input
                            type="checkbox"
                            checked={jobFilters.remoteOnly}
                            onChange={(e) => setJobFilters(prev => ({ ...prev, remoteOnly: e.target.checked }))}
                            className="w-4 h-4 text-green-600 border-green-300 rounded focus:ring-green-500"
                          />
                          <span>Remote Only</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-center">
                      <Button
                        onClick={handleSearchJobs}
                        loading={searchJobsMutation.isLoading}
                        className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3"
                      >
                        <Search className="w-5 h-5" />
                        <span>Find Job Opportunities</span>
                      </Button>
                    </div>
                  </div>

                  {/* Job Results */}
                  {searchJobsMutation.data && (
                    <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-gray-900 flex items-center">
                          <Briefcase className="w-5 h-5 mr-2 text-blue-600" />
                          Available Positions ({searchJobsMutation.data.jobs.length})
                        </h4>
                        <Button
                          onClick={() => setShowJobSearch(!showJobSearch)}
                          variant="outline"
                          size="sm"
                        >
                          {showJobSearch ? 'Hide' : 'Show'} Jobs
                        </Button>
                      </div>

                      {showJobSearch && (
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                          {searchJobsMutation.data.jobs.map((job, index) => (
                            <div key={job.id || index} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <h5 className="font-semibold text-gray-900 mb-1">{job.title}</h5>
                                  <div className="flex items-center space-x-3 text-sm text-gray-600 mb-2">
                                    <span className="flex items-center">
                                      <Building className="w-4 h-4 mr-1" />
                                      {job.company}
                                    </span>
                                    {job.location && (
                                      <span className="flex items-center">
                                        <MapPin className="w-4 h-4 mr-1" />
                                        {job.location}
                                      </span>
                                    )}
                                    {job.isRemote && (
                                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                                        Remote
                                      </span>
                                    )}
                                  </div>
                                  
                                  {job.salaryMin && job.salaryMax && (
                                    <div className="flex items-center text-sm text-green-600 mb-2">
                                      <DollarSign className="w-4 h-4 mr-1" />
                                      ${job.salaryMin?.toLocaleString()} - ${job.salaryMax?.toLocaleString()}
                                    </div>
                                  )}

                                  <p className="text-sm text-gray-700 line-clamp-2 mb-3">
                                    {job.description}
                                  </p>
                                </div>

                                {job.matchScore && (
                                  <div className="ml-4 text-center">
                                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-1">
                                      <Star className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <span className="text-xs font-medium text-blue-600">
                                      {job.matchScore}% match
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2 text-xs text-gray-500">
                                  {job.postedDate && (
                                    <span className="flex items-center">
                                      <Clock className="w-3 h-3 mr-1" />
                                      {new Date(job.postedDate).toLocaleDateString()}
                                    </span>
                                  )}
                                  <span className="bg-gray-100 px-2 py-1 rounded">
                                    {job.employmentType}
                                  </span>
                                </div>

                                <Button
                                  onClick={() => handleApplyForJob(job)}
                                  loading={applyJobMutation.isLoading}
                                  size="sm"
                                  className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                >
                                  <Send className="w-4 h-4" />
                                  <span>Apply Now</span>
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Additional Career Info */}
        {(career.industries || career.workEnvironment || career.jobGrowth) && (
          <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 via-pink-600/5 to-blue-600/5"></div>
            
            <div className="relative">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Additional Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {career.industries && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <Building className="w-5 h-5 text-blue-600 mr-2" />
                      Industries
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {career.industries.map((industry, index) => (
                        <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                          {industry}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {career.workEnvironment && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Work Environment</h3>
                    <div className="flex flex-wrap gap-2">
                      {career.workEnvironment.map((env, index) => (
                        <span key={index} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                          {env}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {career.jobGrowth && (
                  <div className="md:col-span-2">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
                      Job Growth Outlook
                    </h3>
                    <p className="text-gray-700">{career.jobGrowth}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}