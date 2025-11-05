import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  ArrowLeft, BookOpen, Clock, CheckCircle, Target, Zap,
  ExternalLink, Play, Award, Calendar, TrendingUp, Lightbulb,
  Download, Share2, Star, FileText, Printer, ChevronRight,
  ChevronDown, ChevronUp, ChevronLeft, BarChart3, Users, Globe,
  History, Bookmark, Trash2, RefreshCw, Plus, FolderOpen
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { roadmapsAPI } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { notify } from '../utils/notifications'

export function Roadmap() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [roadmapData, setRoadmapData] = useState(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [expandedSteps, setExpandedSteps] = useState({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [showSavedRoadmaps, setShowSavedRoadmaps] = useState(false)
  const [selectedRoadmapId, setSelectedRoadmapId] = useState(null)
  
  // Professional duplicate prevention using useRef
  const generationAttempted = useRef(false)
  const currentGenerationId = useRef(null)
  
  // Professional cache management
  const [forceRefresh, setForceRefresh] = useState(0)

  // Get data from navigation state (preferred) or URL parameters (fallback)
  const stateData = location.state
  const careerId = stateData?.careerId || searchParams.get('career')
  const careerName = stateData?.careerName || searchParams.get('careerName')
  const matchPercentage = stateData?.matchPercentage || searchParams.get('matchPercentage')
  const missingSkillsParam = searchParams.get('missingSkills')
  const roadmapId = searchParams.get('id')

  // Fetch user's saved roadmaps with cache invalidation
  const { data: savedRoadmaps, isLoading: loadingSaved, refetch: refetchRoadmaps } = useQuery({
    queryKey: ['my-roadmaps'],
    queryFn: roadmapsAPI.getMyRoadmaps,
    enabled: !!user,
    staleTime: 0, // Always fetch fresh data
    cacheTime: 0, // Don't cache the data
    refetchOnMount: true, // Refetch when component mounts
    refetchOnWindowFocus: true // Refetch when window gains focus
  })

  // Fetch specific roadmap if ID is provided with cache invalidation
  const { data: specificRoadmap, isLoading: loadingSpecific } = useQuery({
    queryKey: ['roadmap', roadmapId],
    queryFn: () => roadmapsAPI.getById(roadmapId),
    enabled: !!roadmapId && !!user,
    staleTime: 0, // Always fetch fresh data
    cacheTime: 0, // Don't cache the data
    refetchOnMount: true, // Refetch when component mounts
    retry: (failureCount, error) => {
      // Don't retry if roadmap is not found (404)
      if (error?.response?.status === 404) {
        return false;
      }
      return failureCount < 3;
    }
  })

  // Generate roadmap mutation with enhanced UX
  const generateRoadmapMutation = useMutation({
    mutationFn: async ({ careerId, userSkills, missingSkills, matchPercentage, generationId }) => {
      console.log('🚀 Starting roadmap generation with ID:', generationId);
      
      // Double-check if this generation ID is still current
      if (currentGenerationId.current !== generationId) {
        console.log('⚠️ Generation ID mismatch, aborting:', { current: currentGenerationId.current, requested: generationId });
        throw new Error('Generation request superseded');
      }

      setIsGenerating(true);
      setGenerationProgress(0);

      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 15;
        });
      }, 500);

      try {
        const result = await roadmapsAPI.generate(careerId, userSkills, missingSkills, matchPercentage);
        clearInterval(progressInterval);
        setGenerationProgress(100);

        // Small delay to show completion
        setTimeout(() => {
          setIsGenerating(false);
          setGenerationProgress(0);
        }, 800);

        console.log('✅ Roadmap generation completed for ID:', generationId);
        return result;
      } catch (error) {
        clearInterval(progressInterval);
        setIsGenerating(false);
        setGenerationProgress(0);
        
        // Reset generation tracking on error
        generationAttempted.current = false;
        currentGenerationId.current = null;
        
        console.error('❌ Roadmap generation failed for ID:', generationId, error);
        throw error;
      }
    },
    onSuccess: (data) => {
      setRoadmapData(data)
      // Invalidate and refetch roadmaps cache after successful generation
      refetchRoadmaps()
      // Expand first step by default
      setExpandedSteps({ 0: true })

      // Show success notification if roadmap was saved to database
      if (data.roadmapId) {
        notify.success('Roadmap saved to your profile!', {
          title: 'Saved Successfully! 💾',
          description: 'You can access this roadmap anytime from your dashboard.'
        })
        // Refetch saved roadmaps to update the list
        refetchRoadmaps()
        // Update URL to include roadmap ID
        const newUrl = new URL(window.location)
        newUrl.searchParams.set('id', data.roadmapId)
        window.history.replaceState({}, '', newUrl)
        setSelectedRoadmapId(data.roadmapId)
      }
    },
    onError: (error) => {
      notify.error('Failed to generate roadmap. Please try again.', {
        title: 'Generation Failed ❌',
        description: error.message
      })
    }
  })

  // Professional roadmap generation with comprehensive duplicate prevention
  useEffect(() => {
    console.log('🔍 Roadmap useEffect triggered');
    console.log('State data:', stateData);
    console.log('URL params:', { careerId, careerName, matchPercentage });
    console.log('Generation attempted:', generationAttempted.current);
    console.log('Current generation ID:', currentGenerationId.current);

    // COMPREHENSIVE DUPLICATE PREVENTION
    // 1. Check if generation already attempted for this session
    if (generationAttempted.current) {
      console.log('⏭️ Skipping - generation already attempted for this session');
      return;
    }

    // 2. Check if roadmap already exists
    if (roadmapData) {
      console.log('⏭️ Skipping - roadmap data already exists');
      return;
    }

    // 3. Check if currently generating
    if (isGenerating || generateRoadmapMutation.isLoading) {
      console.log('⏭️ Skipping - generation already in progress');
      return;
    }

    // 4. Check if we have a specific roadmap ID (viewing existing roadmap)
    if (roadmapId) {
      console.log('⏭️ Skipping - viewing specific roadmap by ID');
      return;
    }

    // Create unique generation ID for this attempt
    const generationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Priority 1: Use state data (from navigation)
    if (stateData && stateData.careerId && stateData.missingSkills) {
      console.log('✅ Using state data for roadmap generation');
      console.log('🆔 Generation ID:', generationId);
      
      // Mark generation as attempted BEFORE making the call
      generationAttempted.current = true;
      currentGenerationId.current = generationId;
      
      generateRoadmapMutation.mutate({
        careerId: stateData.careerId,
        userSkills: stateData.userSkills || [],
        missingSkills: stateData.missingSkills,
        matchPercentage: parseInt(stateData.matchPercentage) || 0,
        generationId // Include for tracking
      });
      return;
    }

    // Priority 2: Fallback to URL parameters (legacy support)
    if (careerId && missingSkillsParam && user?.skills) {
      console.log('⚠️ Falling back to URL parameters');
      console.log('🆔 Generation ID:', generationId);
      
      try {
        const missingSkills = JSON.parse(missingSkillsParam);
        const userSkills = user.skills.map(skill => ({
          skillId: skill.skillId._id || skill.skillId,
          skillName: skill.skillId.skillName || skill.skillName,
          proficiency: skill.proficiency
        }));

        // Mark generation as attempted BEFORE making the call
        generationAttempted.current = true;
        currentGenerationId.current = generationId;

        generateRoadmapMutation.mutate({
          careerId,
          userSkills,
          missingSkills,
          matchPercentage: parseInt(matchPercentage) || 0,
          generationId // Include for tracking
        });
      } catch (error) {
        console.error('Error parsing URL parameters:', error);
        notify.error('Invalid roadmap parameters. Please try again from the career details page.');
        // Reset on error
        generationAttempted.current = false;
        currentGenerationId.current = null;
      }
    }
  }, [stateData, careerId, missingSkillsParam, user?.skills]) // Removed roadmapData and isGenerating from deps

  // Delete roadmap mutation
  const deleteRoadmapMutation = useMutation({
    mutationFn: roadmapsAPI.delete,
    onSuccess: () => {
      notify.success('Roadmap deleted successfully!', {
        title: 'Deleted ✅'
      });
      // Refresh the roadmaps list
      refetchRoadmaps();
      // Clear selected roadmap if it was deleted
      setRoadmapData(null);
      setSelectedRoadmapId(null);
    },
    onError: (error) => {
      notify.error('Failed to delete roadmap. Please try again.', {
        title: 'Delete Failed ❌'
      });
      console.error('Delete roadmap error:', error);
    }
  });

  // Professional cache management functions
  const handleForceRefresh = async () => {
    console.log('🔄 Force refreshing roadmaps data...');
    try {
      // Clear any existing roadmap data
      setRoadmapData(null);
      setSelectedRoadmapId(null);
      
      // Force refetch from server
      await refetchRoadmaps();
      
      // Increment force refresh counter to trigger re-renders
      setForceRefresh(prev => prev + 1);
      
      notify.success('Roadmaps refreshed successfully!', {
        title: 'Data Refreshed ✅'
      });
      
      console.log('✅ Force refresh completed');
    } catch (error) {
      console.error('❌ Force refresh failed:', error);
      notify.error('Failed to refresh data. Please try again.', {
        title: 'Refresh Failed ❌'
      });
    }
  };

  const handleClearCache = () => {
    console.log('🗑️ Clearing all cached data...');
    
    // Clear local state
    setRoadmapData(null);
    setSelectedRoadmapId(null);
    setShowSavedRoadmaps(false);
    
    // Reset generation tracking
    generationAttempted.current = false;
    currentGenerationId.current = null;
    
    // Force refresh
    handleForceRefresh();
    
    console.log('✅ Cache cleared successfully');
  };

  // Load specific roadmap if ID is provided
  useEffect(() => {
    if (specificRoadmap && !roadmapData) {
      console.log('📋 Loading saved roadmap:', roadmapId)
      setRoadmapData(specificRoadmap)
      setSelectedRoadmapId(roadmapId)
      setExpandedSteps({ 0: true })
    }
  }, [specificRoadmap, roadmapData, roadmapId])

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-800 border-green-200'
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'advanced': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getResourceTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'course': return BookOpen
      case 'tutorial': return Play
      case 'book': return BookOpen
      case 'documentation': return ExternalLink
      default: return BookOpen
    }
  }

  const toggleStepExpansion = (stepIndex) => {
    setExpandedSteps(prev => ({
      ...prev,
      [stepIndex]: !prev[stepIndex]
    }))
  }

  const loadSavedRoadmap = async (id) => {
    try {
      const savedRoadmap = await roadmapsAPI.getById(id)
      setRoadmapData(savedRoadmap)
      setSelectedRoadmapId(id)
      setExpandedSteps({ 0: true })

      // Update URL
      const newUrl = new URL(window.location)
      newUrl.searchParams.set('id', id)
      window.history.replaceState({}, '', newUrl)

      notify.success('Roadmap loaded successfully!', {
        title: 'Loaded! 📋'
      })
    } catch (error) {
      notify.error('Failed to load roadmap', {
        title: 'Load Failed ❌'
      })
    }
  }

  const deleteRoadmap = async (id) => {
    if (!confirm('Are you sure you want to delete this roadmap?')) return

    try {
      await roadmapsAPI.delete(id)
      refetchRoadmaps()

      // If we're currently viewing the deleted roadmap, clear it
      if (selectedRoadmapId === id) {
        setRoadmapData(null)
        setSelectedRoadmapId(null)
        const newUrl = new URL(window.location)
        newUrl.searchParams.delete('id')
        window.history.replaceState({}, '', newUrl)
      }

      notify.success('Roadmap deleted successfully!', {
        title: 'Deleted! 🗑️'
      })
    } catch (error) {
      notify.error('Failed to delete roadmap', {
        title: 'Delete Failed ❌'
      })
    }
  }

  const exportToPDF = async () => {
    if (!roadmapData) return

    try {
      // Create a clean version of the roadmap for PDF
      const pdfContent = generatePDFContent(roadmapData)

      // Use browser's print functionality for PDF generation
      const printWindow = window.open('', '_blank')
      printWindow.document.write(pdfContent)
      printWindow.document.close()
      printWindow.focus()
      printWindow.print()

      notify.success('PDF export initiated! Use your browser\'s print dialog to save as PDF.', {
        title: 'Export Ready 📄'
      })
    } catch (error) {
      notify.error('Failed to export PDF. Please try again.', {
        title: 'Export Failed ❌'
      })
    }
  }

  const generatePDFContent = (data) => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Learning Roadmap - ${data.career.name}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #2d3748;
          background: #ffffff;
          font-size: 14px;
        }
        
        .container {
          max-width: 210mm;
          margin: 0 auto;
          padding: 20mm;
          background: white;
        }
        
        /* Header Styles */
        .header {
          text-align: center;
          margin-bottom: 40px;
          padding-bottom: 30px;
          border-bottom: 3px solid #4299e1;
          position: relative;
        }
        
        .header::after {
          content: '';
          position: absolute;
          bottom: -3px;
          left: 50%;
          transform: translateX(-50%);
          width: 100px;
          height: 3px;
          background: linear-gradient(90deg, #4299e1, #9f7aea);
        }
        
        .header h1 {
          color: #1a202c;
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 8px;
          letter-spacing: -0.5px;
        }
        
        .header .subtitle {
          color: #4a5568;
          font-size: 18px;
          font-weight: 500;
          margin-bottom: 16px;
        }
        
        .header .description {
          color: #718096;
          font-size: 14px;
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.5;
        }
        
        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin: 30px 0;
          padding: 25px;
          background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }
        
        .stat-item {
          text-align: center;
          padding: 15px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        
        .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #4299e1;
          margin-bottom: 4px;
        }
        
        .stat-label {
          font-size: 12px;
          color: #718096;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        /* Section Headers */
        .section-header {
          font-size: 24px;
          font-weight: 700;
          color: #1a202c;
          margin: 40px 0 25px 0;
          padding-bottom: 10px;
          border-bottom: 2px solid #e2e8f0;
          display: flex;
          align-items: center;
        }
        
        .section-header::before {
          content: '';
          width: 4px;
          height: 24px;
          background: linear-gradient(135deg, #4299e1, #9f7aea);
          margin-right: 12px;
          border-radius: 2px;
        }
        
        /* Step Cards */
        .step-card {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          margin-bottom: 25px;
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0,0,0,0.05);
          page-break-inside: avoid;
        }
        
        .step-header {
          background: linear-gradient(135deg, #4299e1 0%, #9f7aea 100%);
          color: white;
          padding: 20px;
          display: flex;
          align-items: center;
        }
        
        .step-number {
          width: 50px;
          height: 50px;
          background: rgba(255,255,255,0.2);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          font-weight: 700;
          margin-right: 20px;
          backdrop-filter: blur(10px);
        }
        
        .step-info h3 {
          font-size: 20px;
          font-weight: 600;
          margin-bottom: 8px;
        }
        
        .step-meta {
          display: flex;
          align-items: center;
          gap: 15px;
          font-size: 14px;
          opacity: 0.9;
        }
        
        .importance-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .importance-essential {
          background: rgba(255,255,255,0.2);
          color: white;
        }
        
        .importance-important {
          background: rgba(255,255,255,0.15);
          color: white;
        }
        
        /* Step Content */
        .step-content {
          padding: 25px;
        }
        
        .content-section {
          margin-bottom: 25px;
        }
        
        .content-section:last-child {
          margin-bottom: 0;
        }
        
        .content-section h4 {
          font-size: 16px;
          font-weight: 600;
          color: #2d3748;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
        }
        
        .content-section h4::before {
          content: '';
          width: 3px;
          height: 16px;
          background: #4299e1;
          margin-right: 8px;
          border-radius: 2px;
        }
        
        /* Objectives List */
        .objectives-list {
          list-style: none;
          padding: 0;
        }
        
        .objectives-list li {
          padding: 8px 0;
          padding-left: 25px;
          position: relative;
          color: #4a5568;
          line-height: 1.5;
        }
        
        .objectives-list li::before {
          content: "✓";
          position: absolute;
          left: 0;
          top: 8px;
          color: #48bb78;
          font-weight: 700;
          font-size: 14px;
        }
        
        /* Resources Grid */
        .resources-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 15px;
        }
        
        .resource-item {
          background: #f7fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 15px;
          border-left: 4px solid #4299e1;
        }
        
        .resource-title {
          font-weight: 600;
          color: #2d3748;
          margin-bottom: 4px;
          font-size: 14px;
        }
        
        .resource-type {
          display: inline-block;
          background: #4299e1;
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
        }
        
        .resource-url {
          color: #718096;
          font-size: 12px;
          word-break: break-all;
        }
        
        /* Projects */
        .projects-list {
          display: grid;
          gap: 12px;
        }
        
        .project-item {
          background: linear-gradient(135deg, #fef5e7 0%, #fed7aa 100%);
          border: 1px solid #f6ad55;
          border-radius: 8px;
          padding: 15px;
          border-left: 4px solid #ed8936;
        }
        
        .project-title {
          font-weight: 600;
          color: #744210;
          margin-bottom: 6px;
        }
        
        .project-description {
          color: #975a16;
          font-size: 13px;
          line-height: 1.4;
        }
        
        /* Assessment Methods */
        .assessment-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        
        .assessment-tag {
          background: linear-gradient(135deg, #e6fffa 0%, #b2f5ea 100%);
          color: #234e52;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
          border: 1px solid #81e6d9;
        }
        
        /* Milestones Section */
        .milestones-section {
          background: linear-gradient(135deg, #fffaf0 0%, #fef5e7 100%);
          border: 1px solid #f6ad55;
          border-radius: 12px;
          padding: 30px;
          margin: 30px 0;
        }
        
        .milestone-item {
          background: white;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 15px;
          border-left: 4px solid #ed8936;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        
        .milestone-item:last-child {
          margin-bottom: 0;
        }
        
        .milestone-header {
          display: flex;
          align-items: center;
          margin-bottom: 10px;
        }
        
        .milestone-week {
          background: linear-gradient(135deg, #ed8936, #f6ad55);
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          margin-right: 15px;
        }
        
        .milestone-title {
          font-weight: 600;
          color: #744210;
          font-size: 16px;
        }
        
        .milestone-description {
          color: #975a16;
          margin-bottom: 12px;
          line-height: 1.5;
        }
        
        .milestone-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        
        .skill-tag {
          background: #fef5e7;
          color: #744210;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 500;
          border: 1px solid #f6ad55;
        }
        
        /* Tips Section */
        .tips-section {
          background: linear-gradient(135deg, #f0fff4 0%, #c6f6d5 100%);
          border: 1px solid #68d391;
          border-radius: 12px;
          padding: 30px;
          margin: 30px 0;
        }
        
        .tips-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 15px;
        }
        
        .tip-item {
          background: white;
          border-radius: 8px;
          padding: 15px;
          border-left: 4px solid #48bb78;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
          display: flex;
          align-items: flex-start;
        }
        
        .tip-icon {
          color: #48bb78;
          margin-right: 10px;
          margin-top: 2px;
          font-size: 16px;
        }
        
        .tip-text {
          color: #22543d;
          line-height: 1.5;
          font-size: 13px;
        }
        
        /* Footer */
        .footer {
          text-align: center;
          margin-top: 50px;
          padding-top: 25px;
          border-top: 2px solid #e2e8f0;
          color: #718096;
          font-size: 12px;
        }
        
        .footer-logo {
          font-weight: 600;
          color: #4299e1;
          margin-bottom: 5px;
        }
        
        /* Print Styles */
        @media print {
          body { 
            margin: 0;
            font-size: 12px;
          }
          .container {
            padding: 15mm;
          }
          .step-card {
            page-break-inside: avoid;
            margin-bottom: 20px;
          }
          .milestones-section,
          .tips-section {
            page-break-inside: avoid;
          }
        }
        
        @page {
          margin: 15mm;
          size: A4;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <h1>Learning Roadmap</h1>
          <div class="subtitle">Path to becoming a ${data.career.name}</div>
          <div class="description">${data.roadmap.introduction}</div>
        </div>
        
        <!-- Stats Grid -->
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-value">${data.skillGap.matchPercentage}%</div>
            <div class="stat-label">Complete</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">${data.roadmap.totalEstimatedTime}</div>
            <div class="stat-label">Duration</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">${data.skillGap.skillsToLearn}</div>
            <div class="stat-label">Skills to Learn</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">${data.roadmap.milestones.length}</div>
            <div class="stat-label">Milestones</div>
          </div>
        </div>

        <!-- Learning Steps -->
        <div class="section-header">Learning Steps</div>
        ${data.roadmap.roadmapSteps.map(step => `
          <div class="step-card">
            <div class="step-header">
              <div class="step-number">${step.stepNumber}</div>
              <div class="step-info">
                <h3>${step.skillName}</h3>
                <div class="step-meta">
                  <span class="importance-badge importance-${step.importance?.toLowerCase() || 'important'}">${step.importance}</span>
                  <span>⏱️ ${step.estimatedTime}</span>
                </div>
              </div>
            </div>
            
            <div class="step-content">
              <div class="content-section">
                <h4>Learning Objectives</h4>
                <ul class="objectives-list">
                  ${step.learningObjectives.map(obj => `<li>${obj}</li>`).join('')}
                </ul>
              </div>

              <div class="content-section">
                <h4>Recommended Resources</h4>
                <div class="resources-grid">
                  ${step.resources.map(resource => `
                    <div class="resource-item">
                      <div class="resource-type">${resource.type}</div>
                      <div class="resource-title">${resource.title}</div>
                      <div class="resource-url">${resource.url}</div>
                    </div>
                  `).join('')}
                </div>
              </div>

              ${step.projects && step.projects.length > 0 ? `
                <div class="content-section">
                  <h4>Practice Projects</h4>
                  <div class="projects-list">
                    ${step.projects.map(project => `
                      <div class="project-item">
                        <div class="project-title">${project.title}</div>
                        <div class="project-description">${project.description}</div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              <div class="content-section">
                <h4>Assessment Methods</h4>
                <div class="assessment-tags">
                  ${step.assessmentMethods.map(method => `
                    <span class="assessment-tag">${method}</span>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        `).join('')}

        ${data.roadmap.milestones && data.roadmap.milestones.length > 0 ? `
          <div class="section-header">Milestones & Checkpoints</div>
          <div class="milestones-section">
            ${data.roadmap.milestones.map(milestone => `
              <div class="milestone-item">
                <div class="milestone-header">
                  <div class="milestone-week">${milestone.week}</div>
                  <div class="milestone-title">Week ${milestone.week}: ${milestone.title}</div>
                </div>
                <div class="milestone-description">${milestone.description}</div>
                <div class="milestone-skills">
                  ${milestone.skillsCompleted.map(skill => `
                    <span class="skill-tag">${skill}</span>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${data.roadmap.successTips && data.roadmap.successTips.length > 0 ? `
          <div class="section-header">Tips for Success</div>
          <div class="tips-section">
            <div class="tips-grid">
              ${data.roadmap.successTips.map(tip => `
                <div class="tip-item">
                  <div class="tip-icon">💡</div>
                  <div class="tip-text">${tip}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Footer -->
        <div class="footer">
          <div class="footer-logo">Skill Career Mapper</div>
          <div>Generated on ${new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })}</div>
        </div>
      </div>
    </body>
    </html>
    `
  }

  if (generateRoadmapMutation.isLoading || isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-40 -right-32 w-80 h-80 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-pulse"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl flex items-center justify-center animate-pulse">
                <Zap className="w-12 h-12 text-white" />
              </div>
              <div className="absolute inset-0 border-4 border-transparent border-t-blue-600 rounded-3xl animate-spin"></div>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              🚀 Generating Your Personalized Roadmap
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Our AI is analyzing your skills and creating a custom learning path...
            </p>

            {/* Progress Bar */}
            <div className="max-w-md mx-auto mb-8">
              <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-600 to-purple-600 h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${generationProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                {generationProgress < 30 && "🔍 Analyzing your skills..."}
                {generationProgress >= 30 && generationProgress < 60 && "🤖 AI is crafting your roadmap..."}
                {generationProgress >= 60 && generationProgress < 90 && "📚 Adding resources and projects..."}
                {generationProgress >= 90 && "✨ Finalizing your learning path..."}
              </p>
            </div>

            <div className="flex items-center justify-center space-x-2">
              <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce"></div>
              <div className="w-3 h-3 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-3 h-3 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>

            <p className="text-sm text-gray-500 mt-6">
              This usually takes 10-15 seconds. Please wait...
            </p>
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

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </button>

        {/* Saved Roadmaps Section */}
        {savedRoadmaps?.roadmaps?.length > 0 && (
          <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-6 mb-8">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 via-blue-600/5 to-green-600/5"></div>

            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                    <History className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Your Saved Roadmaps</h2>
                    <p className="text-gray-600 text-sm">{savedRoadmaps.total} roadmaps saved</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    onClick={handleForceRefresh}
                    variant="outline"
                    size="sm"
                    className="flex items-center space-x-2"
                    disabled={loadingSaved}
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingSaved ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </Button>
                  
                  <Button
                    onClick={() => setShowSavedRoadmaps(!showSavedRoadmaps)}
                    variant="outline"
                    size="sm"
                    className="flex items-center space-x-2"
                  >
                    <FolderOpen className="w-4 h-4" />
                    <span>{showSavedRoadmaps ? 'Hide' : 'Show'} All</span>
                  </Button>
                </div>
              </div>

              {showSavedRoadmaps && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedRoadmaps.roadmaps.map((roadmap) => (
                    <div
                      key={roadmap.id}
                      className={`relative p-4 rounded-xl border transition-all duration-200 cursor-pointer hover:shadow-lg ${selectedRoadmapId === roadmap.id
                        ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-100'
                        : 'bg-white/60 border-gray-200 hover:border-blue-300'
                        }`}
                      onClick={() => loadSavedRoadmap(roadmap.id)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 text-sm mb-1">
                            {roadmap.careerName}
                          </h3>
                          <div className="flex items-center space-x-2 text-xs text-gray-600">
                            <Clock className="w-3 h-3" />
                            <span>{roadmap.totalEstimatedTime}</span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            if (window.confirm('Are you sure you want to delete this roadmap? This action cannot be undone.')) {
                              deleteRoadmapMutation.mutate(roadmap.id)
                            }
                          }}
                          className="p-1 hover:bg-red-100 rounded-lg transition-colors"
                          disabled={deleteRoadmapMutation.isLoading}
                        >
                          <Trash2 className={`w-4 h-4 text-gray-400 hover:text-red-600 ${deleteRoadmapMutation.isLoading ? 'animate-pulse' : ''}`} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-3">
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            {roadmap.stepsCount} steps
                          </span>
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">
                            {roadmap.completionPercentage}% done
                          </span>
                        </div>

                        <span className="text-gray-500">
                          {new Date(roadmap.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {roadmapData ? (
          <>
            {/* Roadmap Header */}
            <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8 mb-8">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-yellow-400/20 rounded-full blur-2xl"></div>

              <div className="relative">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h1 className="text-4xl font-bold text-gray-900">
                        Your Learning Roadmap
                      </h1>
                      <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                        ✨ AI Generated
                      </div>
                    </div>
                    <p className="text-xl text-gray-600 mb-4">
                      Path to becoming a {roadmapData.career.name}
                    </p>
                    <p className="text-gray-700 leading-relaxed max-w-4xl">
                      {roadmapData.roadmap.introduction}
                    </p>
                  </div>

                  <div className="flex items-center space-x-3 ml-6">
                    <Button
                      onClick={exportToPDF}
                      variant="outline"
                      className="flex items-center space-x-2 bg-white/80 hover:bg-white border-gray-200 hover:border-gray-300"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export PDF</span>
                    </Button>
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </div>

                {/* Progress Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-gray-700">
                        {roadmapData.skillGap.matchPercentage}% Complete
                      </span>
                    </div>
                  </div>

                  <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-700">
                        {roadmapData.roadmap.totalEstimatedTime}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                    <div className="flex items-center space-x-2">
                      <BookOpen className="w-4 h-4 text-purple-600" />
                      <span className="text-sm font-medium text-gray-700">
                        {roadmapData.skillGap.skillsToLearn} Skills to Learn
                      </span>
                    </div>
                  </div>

                  <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/30">
                    <div className="flex items-center space-x-2">
                      <Award className="w-4 h-4 text-yellow-600" />
                      <span className="text-sm font-medium text-gray-700">
                        {roadmapData.roadmap.milestones.length} Milestones
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Learning Steps */}
            <div className="space-y-6 mb-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Learning Steps</h2>
                <div className="text-sm text-gray-500">
                  {roadmapData.roadmap.roadmapSteps.length} steps • {roadmapData.roadmap.totalEstimatedTime}
                </div>
              </div>

              {roadmapData.roadmap.roadmapSteps.map((step, index) => {
                const ResourceIcon = getResourceTypeIcon(step.resources[0]?.type)
                const isExpanded = expandedSteps[index]
                const isCurrentStep = index === currentStep

                return (
                  <div key={index} className={`relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-sm border transition-all duration-300 ${isCurrentStep
                    ? 'border-blue-300 shadow-xl ring-2 ring-blue-100'
                    : 'border-white/20 shadow-lg hover:shadow-xl'
                    }`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/3 via-purple-600/3 to-pink-600/3"></div>

                    {/* Step Progress Line */}
                    {index < roadmapData.roadmap.roadmapSteps.length - 1 && (
                      <div className="absolute left-6 top-16 w-0.5 h-8 bg-gradient-to-b from-blue-600 to-purple-600 opacity-30"></div>
                    )}

                    <div className="relative">
                      {/* Step Header - Always Visible */}
                      <div
                        className="p-6 cursor-pointer hover:bg-white/20 transition-colors"
                        onClick={() => toggleStepExpansion(index)}
                      >
                        <div className="flex items-center space-x-4">
                          {/* Step Number with Status */}
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 ${isCurrentStep
                            ? 'bg-gradient-to-br from-blue-600 to-purple-600 ring-4 ring-blue-100'
                            : 'bg-gradient-to-br from-gray-400 to-gray-500'
                            }`}>
                            {step.stepNumber}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">
                                  {step.skillName}
                                </h3>
                                <div className="flex items-center space-x-3">
                                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${step.importance === 'Essential' ? 'bg-red-100 text-red-800 border-red-200' :
                                    step.importance === 'Important' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                      'bg-blue-100 text-blue-800 border-blue-200'
                                    }`}>
                                    {step.importance}
                                  </span>
                                  <span className="flex items-center text-sm text-gray-600">
                                    <Clock className="w-4 h-4 mr-1" />
                                    {step.estimatedTime}
                                  </span>
                                  <span className="flex items-center text-sm text-gray-600">
                                    <BookOpen className="w-4 h-4 mr-1" />
                                    {step.resources.length} resources
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center space-x-2">
                                {isCurrentStep && (
                                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                    Current Step
                                  </span>
                                )}
                                <button className="p-1 hover:bg-white/30 rounded-lg transition-colors">
                                  {isExpanded ? (
                                    <ChevronUp className="w-5 h-5 text-gray-600" />
                                  ) : (
                                    <ChevronDown className="w-5 h-5 text-gray-600" />
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Expandable Content */}
                      {isExpanded && (
                        <div className="px-6 pb-6 border-t border-gray-100/50">
                          <div className="pt-4 space-y-6">
                            {/* Learning Objectives */}
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                                <Target className="w-4 h-4 mr-2 text-blue-600" />
                                Learning Objectives
                              </h4>
                              <div className="bg-blue-50/50 rounded-lg p-4">
                                <ul className="space-y-2">
                                  {step.learningObjectives.map((objective, idx) => (
                                    <li key={idx} className="flex items-start space-x-3 text-sm text-gray-700">
                                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                      <span>{objective}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {/* Resources */}
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                                <BookOpen className="w-4 h-4 mr-2 text-purple-600" />
                                Recommended Resources
                              </h4>
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                {step.resources.map((resource, idx) => {
                                  const Icon = getResourceTypeIcon(resource.type)
                                  return (
                                    <div key={idx} className="bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-300 transition-colors group">
                                      <div className="flex items-start space-x-3">
                                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-blue-200 transition-colors">
                                          <Icon className="w-4 h-4 text-blue-600" />
                                        </div>
                                        <div className="flex-1">
                                          <h5 className="font-medium text-gray-900 text-sm mb-1">{resource.title}</h5>
                                          <div className="flex items-center space-x-2 mb-2">
                                            <span className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">{resource.type}</span>
                                          </div>
                                          <a
                                            href={resource.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs text-blue-600 hover:text-blue-800 flex items-center group-hover:underline"
                                          >
                                            <ExternalLink className="w-3 h-3 mr-1" />
                                            Visit Resource
                                          </a>
                                        </div>
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>

                            {/* Projects */}
                            {step.projects && step.projects.length > 0 && (
                              <div>
                                <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                                  <Lightbulb className="w-4 h-4 mr-2 text-yellow-600" />
                                  Practice Projects
                                </h4>
                                <div className="space-y-3">
                                  {step.projects.map((project, idx) => (
                                    <div key={idx} className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-4 border border-yellow-200">
                                      <div className="flex items-start space-x-3">
                                        <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                          <Lightbulb className="w-4 h-4 text-yellow-600" />
                                        </div>
                                        <div className="flex-1">
                                          <h5 className="font-medium text-yellow-900 text-sm mb-1">{project.title}</h5>
                                          <p className="text-sm text-yellow-800 mb-2">{project.description}</p>
                                          <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${getDifficultyColor(project.difficulty)}`}>
                                            {project.difficulty}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Assessment Methods */}
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                                <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                                Assessment & Validation
                              </h4>
                              <div className="bg-green-50/50 rounded-lg p-4">
                                <div className="flex flex-wrap gap-2">
                                  {step.assessmentMethods.map((method, idx) => (
                                    <span key={idx} className="bg-green-100 text-green-800 px-3 py-1.5 rounded-full text-xs font-medium flex items-center">
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      {method}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Step Navigation */}
                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentStep(Math.max(0, index - 1))}
                                disabled={index === 0}
                                className="flex items-center space-x-2"
                              >
                                <ChevronLeft className="w-4 h-4" />
                                <span>Previous Step</span>
                              </Button>

                              <div className="text-sm text-gray-500">
                                Step {index + 1} of {roadmapData.roadmap.roadmapSteps.length}
                              </div>

                              <Button
                                size="sm"
                                onClick={() => setCurrentStep(Math.min(roadmapData.roadmap.roadmapSteps.length - 1, index + 1))}
                                disabled={index === roadmapData.roadmap.roadmapSteps.length - 1}
                                className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                              >
                                <span>Next Step</span>
                                <ChevronRight className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Milestones */}
            {roadmapData.roadmap.milestones && roadmapData.roadmap.milestones.length > 0 && (
              <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8 mb-8">
                <div className="absolute inset-0 bg-gradient-to-br from-green-600/5 via-blue-600/5 to-purple-600/5"></div>

                <div className="relative">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                    <Award className="w-6 h-6 text-yellow-600 mr-2" />
                    Milestones & Checkpoints
                  </h2>

                  <div className="space-y-4">
                    {roadmapData.roadmap.milestones.map((milestone, index) => (
                      <div key={index} className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-200">
                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center text-white font-bold">
                            {milestone.week}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900">{milestone.title}</h3>
                            <p className="text-gray-700 text-sm mt-1">{milestone.description}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {milestone.skillsCompleted.map((skill, idx) => (
                                <span key={idx} className="bg-yellow-200 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Success Tips */}
            {roadmapData.roadmap.successTips && roadmapData.roadmap.successTips.length > 0 && (
              <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-8">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 via-pink-600/5 to-blue-600/5"></div>

                <div className="relative">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                    <Star className="w-6 h-6 text-purple-600 mr-2" />
                    Tips for Success
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {roadmapData.roadmap.successTips.map((tip, index) => (
                      <div key={index} className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                        <div className="flex items-start space-x-3">
                          <Lightbulb className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                          <p className="text-purple-800 text-sm">{tip}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Default Roadmap Page */
          <div className="text-center py-20">
            <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl p-12">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>

              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <BookOpen className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-gray-900 mb-4">Learning Roadmap</h1>
                <p className="text-xl text-gray-600 mb-8">
                  Your personalized path to career success
                </p>
                <p className="text-gray-700 mb-8 max-w-2xl mx-auto">
                  To generate a personalized roadmap, visit a career from your dashboard and click "View Details"
                  to analyze your skill gaps and create a custom learning path.
                </p>
                <Button
                  onClick={() => navigate('/careers')}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  Explore Careers
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}