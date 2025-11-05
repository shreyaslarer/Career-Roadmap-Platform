import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Github, 
  Linkedin, 
  Calendar,
  GraduationCap,
  Target,
  Award,
  Code,
  Languages,
  Settings,
  Bell,
  Save,
  Plus,
  X,
  Edit3,
  AlertCircle
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { useAuth } from '../hooks/useAuth'
import { profileAPI } from '../services/api'
import { notify } from '../utils/notifications'
import { validateBasicInfo, validateEducation } from '../utils/validation'

export function Profile() {
  const { user, refreshUser } = useAuth()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('basic')
  const [isEditing, setIsEditing] = useState(false)

  // Fetch user profile
  const { data: profile, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: profileAPI.getProfile,
    initialData: user
  })

  // Form states
  const [basicInfo, setBasicInfo] = useState({
    name: '',
    email: '',
    profile: {
      bio: '',
      location: '',
      phone: '',
      website: '',
      linkedin: '',
      github: '',
      dateOfBirth: '',
      gender: '',
      experience: ''
    }
  })

  const [education, setEducation] = useState({
    profile: {
      education: {
        currentLevel: '',
        institution: '',
        major: '',
        graduationYear: '',
        gpa: '',
        achievements: []
      }
    }
  })

  // Initialize form data when profile loads
  useEffect(() => {
    if (profile) {
      setBasicInfo({
        name: profile.name || '',
        email: profile.email || '',
        profile: {
          bio: profile.profile?.bio || '',
          location: profile.profile?.location || '',
          phone: profile.profile?.phone || '',
          website: profile.profile?.website || '',
          linkedin: profile.profile?.linkedin || '',
          github: profile.profile?.github || '',
          dateOfBirth: profile.profile?.dateOfBirth ? profile.profile.dateOfBirth.split('T')[0] : '',
          gender: profile.profile?.gender || '',
          experience: profile.profile?.experience || 'Student'
        }
      })

      setEducation({
        profile: {
          education: {
            currentLevel: profile.profile?.education?.currentLevel || '',
            institution: profile.profile?.education?.institution || '',
            major: profile.profile?.education?.major || '',
            graduationYear: profile.profile?.education?.graduationYear || '',
            gpa: profile.profile?.education?.gpa || '',
            achievements: profile.profile?.education?.achievements || []
          }
        }
      })
    }
  }, [profile])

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
        {/* Header */}
        <div className="mb-10">
          <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8 sm:p-10">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-yellow-400/20 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl"></div>
            
            <div className="relative">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
                    Profile Settings
                  </h1>
                  <p className="text-xl text-gray-600" style={{ lineHeight: '1.6' }}>
                    Manage your profile information and preferences
                  </p>
                </div>
                <div className="hidden sm:flex items-center space-x-2">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <User className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden sticky top-8">
              <div className="p-6">
                <nav className="space-y-2">
                  {[
                    { id: 'basic', label: 'Basic Info', icon: User },
                    { id: 'education', label: 'Education', icon: GraduationCap },
                    { id: 'career', label: 'Career Goals', icon: Target },
                    { id: 'languages', label: 'Languages', icon: Languages },
                    { id: 'certifications', label: 'Certifications', icon: Award },
                    { id: 'projects', label: 'Projects', icon: Code },
                    { id: 'preferences', label: 'Preferences', icon: Settings }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                        activeTab === tab.id
                          ? 'bg-blue-600 text-white shadow-lg'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <tab.icon className="w-5 h-5 mr-3" />
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden">
              {/* Basic Info Tab */}
              {activeTab === 'basic' && (
                <BasicInfoTab 
                  profile={profile}
                  basicInfo={basicInfo}
                  setBasicInfo={setBasicInfo}
                  isEditing={isEditing}
                  setIsEditing={setIsEditing}
                />
              )}

              {/* Education Tab */}
              {activeTab === 'education' && (
                <EducationTab 
                  profile={profile}
                  education={education}
                  setEducation={setEducation}
                />
              )}

              {/* Other tabs will be implemented similarly */}
              {activeTab !== 'basic' && activeTab !== 'education' && (
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 capitalize">
                    {activeTab.replace('-', ' ')} Settings
                  </h3>
                  <p className="text-gray-600">
                    This section is coming soon. You'll be able to manage your {activeTab.replace('-', ' ')} here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Basic Info Tab Component
function BasicInfoTab({ profile, basicInfo, setBasicInfo, isEditing, setIsEditing }) {
  const queryClient = useQueryClient()
  const { refreshUser } = useAuth()
  const [validationErrors, setValidationErrors] = useState({})

  const updateBasicMutation = useMutation({
    mutationFn: profileAPI.updateBasic,
    onSuccess: async (data) => {
      queryClient.setQueryData(['user-profile'], data.user)
      await refreshUser()
      setIsEditing(false)
      setValidationErrors({})
      notify.profileUpdated()
    },
    onError: (error) => {
      if (error.response?.data?.errors) {
        const errors = {}
        error.response.data.errors.forEach(err => {
          errors[err.path] = err.msg
        })
        setValidationErrors(errors)
      }
      notify.saveError('profile')
    }
  })

  const handleSave = () => {
    console.log('Saving basic info:', basicInfo)
    
    // Temporarily disable validation for debugging
    // const validation = validateBasicInfo(basicInfo)
    // if (!validation.isValid) {
    //   console.log('Validation errors:', validation.errors)
    //   setValidationErrors(validation.errors)
    //   toast.error('Please fix the validation errors')
    //   return
    // }
    
    setValidationErrors({})
    console.log('Sending to API:', basicInfo)
    updateBasicMutation.mutate(basicInfo)
  }

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.')
      setBasicInfo(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }))
    } else {
      setBasicInfo(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Basic Information</h3>
          <p className="text-gray-600">Update your personal information and contact details</p>
        </div>
        <div className="flex items-center space-x-3">
          {isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={updateBasicMutation.isLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center disabled:opacity-50"
              >
                <Save className="w-4 h-4 mr-2" />
                {updateBasicMutation.isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="bg-white/80 backdrop-blur-sm border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-2 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center"
            >
              <Edit3 className="w-4 h-4 mr-2" />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Full Name
          </label>
          {isEditing ? (
            <div className="relative">
              <input
                type="text"
                value={basicInfo.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className={`w-full px-4 py-3 pl-12 bg-gray-50/50 border-2 rounded-xl focus:outline-none focus:ring-2 text-gray-900 ${
                  validationErrors.name 
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                    : 'border-gray-200 focus:ring-blue-500 focus:border-blue-500'
                }`}
                placeholder="Enter your full name"
              />
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              {validationErrors.name && (
                <div className="flex items-center mt-2 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {validationErrors.name}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center px-4 py-3 bg-gray-50 rounded-xl">
              <User className="w-5 h-5 text-gray-400 mr-3" />
              <span className="text-gray-900">{profile?.name || 'Not provided'}</span>
            </div>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Email Address
          </label>
          <div className="flex items-center px-4 py-3 bg-gray-50 rounded-xl">
            <Mail className="w-5 h-5 text-gray-400 mr-3" />
            <span className="text-gray-900">{profile?.email}</span>
            <Badge variant="success" className="ml-auto">Verified</Badge>
          </div>
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Phone Number
          </label>
          {isEditing ? (
            <div className="relative">
              <input
                type="tel"
                value={basicInfo.profile.phone}
                onChange={(e) => handleInputChange('profile.phone', e.target.value)}
                className={`w-full px-4 py-3 pl-12 bg-gray-50/50 border-2 rounded-xl focus:outline-none focus:ring-2 text-gray-900 ${
                  validationErrors.phone 
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                    : 'border-gray-200 focus:ring-blue-500 focus:border-blue-500'
                }`}
                placeholder="Enter your phone number"
              />
              <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              {validationErrors.phone && (
                <div className="flex items-center mt-2 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {validationErrors.phone}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center px-4 py-3 bg-gray-50 rounded-xl">
              <Phone className="w-5 h-5 text-gray-400 mr-3" />
              <span className="text-gray-900">{profile?.profile?.phone || 'Not provided'}</span>
            </div>
          )}
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Location
          </label>
          {isEditing ? (
            <div className="relative">
              <input
                type="text"
                value={basicInfo.profile.location}
                onChange={(e) => handleInputChange('profile.location', e.target.value)}
                className="w-full px-4 py-3 pl-12 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                placeholder="Enter your location"
              />
              <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            </div>
          ) : (
            <div className="flex items-center px-4 py-3 bg-gray-50 rounded-xl">
              <MapPin className="w-5 h-5 text-gray-400 mr-3" />
              <span className="text-gray-900">{profile?.profile?.location || 'Not provided'}</span>
            </div>
          )}
        </div>

        {/* Date of Birth */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Date of Birth
          </label>
          {isEditing ? (
            <div className="relative">
              <input
                type="date"
                value={basicInfo.profile.dateOfBirth}
                onChange={(e) => handleInputChange('profile.dateOfBirth', e.target.value)}
                className="w-full px-4 py-3 pl-12 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              />
              <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            </div>
          ) : (
            <div className="flex items-center px-4 py-3 bg-gray-50 rounded-xl">
              <Calendar className="w-5 h-5 text-gray-400 mr-3" />
              <span className="text-gray-900">
                {profile?.profile?.dateOfBirth 
                  ? new Date(profile.profile.dateOfBirth).toLocaleDateString()
                  : 'Not provided'
                }
              </span>
            </div>
          )}
        </div>

        {/* Gender */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Gender
          </label>
          {isEditing ? (
            <select
              value={basicInfo.profile.gender}
              onChange={(e) => handleInputChange('profile.gender', e.target.value)}
              className="w-full px-4 py-3 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          ) : (
            <div className="flex items-center px-4 py-3 bg-gray-50 rounded-xl">
              <User className="w-5 h-5 text-gray-400 mr-3" />
              <span className="text-gray-900">{profile?.profile?.gender || 'Not provided'}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bio */}
      <div className="mt-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Bio
        </label>
        {isEditing ? (
          <textarea
            value={basicInfo.profile.bio}
            onChange={(e) => handleInputChange('profile.bio', e.target.value)}
            rows={4}
            className="w-full px-4 py-3 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
            placeholder="Tell us about yourself..."
          />
        ) : (
          <div className="px-4 py-3 bg-gray-50 rounded-xl min-h-[100px]">
            <p className="text-gray-900">{profile?.profile?.bio || 'No bio provided'}</p>
          </div>
        )}
      </div>

      {/* Social Links */}
      <div className="mt-8">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Social Links</h4>
        <div className="grid md:grid-cols-2 gap-6">
          {/* Website */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Website
            </label>
            {isEditing ? (
              <div className="relative">
                <input
                  type="url"
                  value={basicInfo.profile.website}
                  onChange={(e) => handleInputChange('profile.website', e.target.value)}
                  className="w-full px-4 py-3 pl-12 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  placeholder="https://yourwebsite.com"
                />
                <Globe className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              </div>
            ) : (
              <div className="flex items-center px-4 py-3 bg-gray-50 rounded-xl">
                <Globe className="w-5 h-5 text-gray-400 mr-3" />
                <span className="text-gray-900">{profile?.profile?.website || 'Not provided'}</span>
              </div>
            )}
          </div>

          {/* LinkedIn */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              LinkedIn
            </label>
            {isEditing ? (
              <div className="relative">
                <input
                  type="url"
                  value={basicInfo.profile.linkedin}
                  onChange={(e) => handleInputChange('profile.linkedin', e.target.value)}
                  className="w-full px-4 py-3 pl-12 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  placeholder="https://linkedin.com/in/yourprofile"
                />
                <Linkedin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              </div>
            ) : (
              <div className="flex items-center px-4 py-3 bg-gray-50 rounded-xl">
                <Linkedin className="w-5 h-5 text-gray-400 mr-3" />
                <span className="text-gray-900">{profile?.profile?.linkedin || 'Not provided'}</span>
              </div>
            )}
          </div>

          {/* GitHub */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              GitHub
            </label>
            {isEditing ? (
              <div className="relative">
                <input
                  type="url"
                  value={basicInfo.profile.github}
                  onChange={(e) => handleInputChange('profile.github', e.target.value)}
                  className="w-full px-4 py-3 pl-12 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  placeholder="https://github.com/yourusername"
                />
                <Github className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              </div>
            ) : (
              <div className="flex items-center px-4 py-3 bg-gray-50 rounded-xl">
                <Github className="w-5 h-5 text-gray-400 mr-3" />
                <span className="text-gray-900">{profile?.profile?.github || 'Not provided'}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Education Tab Component
function EducationTab({ profile, education, setEducation }) {
  const queryClient = useQueryClient()
  const { refreshUser } = useAuth()
  const [newAchievement, setNewAchievement] = useState('')
  const [validationErrors, setValidationErrors] = useState({})

  const updateEducationMutation = useMutation({
    mutationFn: profileAPI.updateEducation,
    onSuccess: async (data) => {
      queryClient.setQueryData(['user-profile'], data.user)
      await refreshUser()
      setValidationErrors({})
      notify.success('Your education information has been updated successfully!', {
        title: 'Education Updated! 🎓',
        description: 'Your academic details have been saved to your profile.'
      })
    },
    onError: (error) => {
      if (error.response?.data?.errors) {
        const errors = {}
        error.response.data.errors.forEach(err => {
          errors[err.path] = err.msg
        })
        setValidationErrors(errors)
      }
      notify.saveError('education information')
    }
  })

  const handleSave = () => {
    const validation = validateEducation(education)
    if (!validation.isValid) {
      setValidationErrors(validation.errors)
      notify.validationError()
      return
    }
    
    setValidationErrors({})
    updateEducationMutation.mutate(education)
  }

  const handleInputChange = (field, value) => {
    const fieldPath = field.split('.')
    setEducation(prev => {
      const updated = { ...prev }
      let current = updated
      
      for (let i = 0; i < fieldPath.length - 1; i++) {
        if (!current[fieldPath[i]]) current[fieldPath[i]] = {}
        current = current[fieldPath[i]]
      }
      
      current[fieldPath[fieldPath.length - 1]] = value
      return updated
    })
  }

  const addAchievement = () => {
    if (newAchievement.trim()) {
      setEducation(prev => ({
        ...prev,
        profile: {
          ...prev.profile,
          education: {
            ...prev.profile.education,
            achievements: [...(prev.profile.education.achievements || []), newAchievement.trim()]
          }
        }
      }))
      setNewAchievement('')
    }
  }

  const removeAchievement = (index) => {
    setEducation(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        education: {
          ...prev.profile.education,
          achievements: prev.profile.education.achievements.filter((_, i) => i !== index)
        }
      }
    }))
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Education</h3>
          <p className="text-gray-600">Share your educational background and achievements</p>
        </div>
        <button
          onClick={handleSave}
          disabled={updateEducationMutation.isLoading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center disabled:opacity-50"
        >
          <Save className="w-4 h-4 mr-2" />
          {updateEducationMutation.isLoading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Current Level */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Current Education Level
          </label>
          <select
            value={education.profile.education.currentLevel}
            onChange={(e) => handleInputChange('profile.education.currentLevel', e.target.value)}
            className="w-full px-4 py-3 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
          >
            <option value="">Select education level</option>
            <option value="High School">High School</option>
            <option value="Undergraduate">Undergraduate</option>
            <option value="Graduate">Graduate</option>
            <option value="PhD">PhD</option>
            <option value="Bootcamp">Bootcamp</option>
            <option value="Self-taught">Self-taught</option>
          </select>
        </div>

        {/* Institution */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Institution
          </label>
          <div className="relative">
            <input
              type="text"
              value={education.profile.education.institution}
              onChange={(e) => handleInputChange('profile.education.institution', e.target.value)}
              className="w-full px-4 py-3 pl-12 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="Enter your institution"
            />
            <GraduationCap className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
        </div>

        {/* Major */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Major/Field of Study
          </label>
          <input
            type="text"
            value={education.profile.education.major}
            onChange={(e) => handleInputChange('profile.education.major', e.target.value)}
            className="w-full px-4 py-3 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            placeholder="e.g., Computer Science, Business Administration"
          />
        </div>

        {/* Graduation Year */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Graduation Year
          </label>
          <input
            type="number"
            min="1950"
            max="2050"
            value={education.profile.education.graduationYear}
            onChange={(e) => handleInputChange('profile.education.graduationYear', parseInt(e.target.value))}
            className="w-full px-4 py-3 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            placeholder="2024"
          />
        </div>

        {/* GPA */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            GPA (Optional)
          </label>
          <input
            type="number"
            min="0"
            max="4"
            step="0.01"
            value={education.profile.education.gpa}
            onChange={(e) => handleInputChange('profile.education.gpa', e.target.value ? parseFloat(e.target.value) : '')}
            className={`w-full px-4 py-3 bg-gray-50/50 border-2 rounded-xl focus:outline-none focus:ring-2 text-gray-900 ${
              validationErrors.gpa 
                ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                : 'border-gray-200 focus:ring-blue-500 focus:border-blue-500'
            }`}
            placeholder="3.75"
          />
          {validationErrors.gpa && (
            <div className="flex items-center mt-2 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {validationErrors.gpa}
            </div>
          )}
        </div>
      </div>

      {/* Achievements */}
      <div className="mt-8">
        <label className="block text-sm font-semibold text-gray-700 mb-4">
          Achievements & Awards
        </label>
        
        {/* Add Achievement */}
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            value={newAchievement}
            onChange={(e) => setNewAchievement(e.target.value)}
            className="flex-1 px-4 py-3 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            placeholder="Add an achievement or award..."
            onKeyPress={(e) => e.key === 'Enter' && addAchievement()}
          />
          <button
            onClick={addAchievement}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Achievements List */}
        <div className="space-y-2">
          {education.profile.education.achievements?.map((achievement, index) => (
            <div key={index} className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl">
              <span className="text-gray-900">{achievement}</span>
              <button
                onClick={() => removeAchievement(index)}
                className="text-gray-400 hover:text-red-500 transition-colors p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          {(!education.profile.education.achievements || education.profile.education.achievements.length === 0) && (
            <p className="text-gray-500 text-center py-4">No achievements added yet</p>
          )}
        </div>
      </div>
    </div>
  )
}