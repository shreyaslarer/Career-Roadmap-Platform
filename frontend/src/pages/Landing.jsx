import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Target, Brain, Briefcase, TrendingUp, Users, Zap, Play, Star, CheckCircle, Lightbulb } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { SITE_NAME } from '../brand'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'

export function Landing() {
  const features = [
    {
      icon: Target,
      title: 'Smart Career Matching',
      description: 'AI-powered analysis of your skills to find perfect career matches with salary insights and growth potential.',
      color: 'bg-blue-500'
    },
    {
      icon: Brain,
      title: 'Personalized Roadmaps',
      description: 'Get custom learning paths with timelines, resources, and projects to bridge your skill gaps efficiently.',
      color: 'bg-purple-500'
    },
    {
      icon: Briefcase,
      title: 'Live Job Board',
      description: 'Access real-time job postings from top companies, filtered by your skills and career preferences.',
      color: 'bg-green-500'
    },
    {
      icon: TrendingUp,
      title: 'Progress Tracking',
      description: 'Monitor your learning journey with detailed analytics, achievements, and milestone celebrations.',
      color: 'bg-orange-500'
    },
    {
      icon: Users,
      title: 'Alternative Paths',
      description: 'Explore freelancing, startups, research opportunities, and non-traditional career routes.',
      color: 'bg-pink-500'
    },
    {
      icon: Zap,
      title: 'Instant Insights',
      description: 'Get immediate feedback on market demand, skill popularity, and career growth projections.',
      color: 'bg-yellow-500'
    }
  ]

  const stats = [
    { number: '10K+', label: 'Students Guided' },
    { number: '500+', label: 'Career Paths' },
    { number: '95%', label: 'Success Rate' },
    { number: '50+', label: 'Partner Companies' }
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* 1. Hero Section - First impression and main value proposition */}
      <section className="relative overflow-hidden bg-white py-20 lg:py-32">
        {/* Background Elements - Subtle accent shapes */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-32 w-80 h-80 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-10"></div>
          <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-5"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:pr-8"
            >
              {/* Badge */}
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-yellow-100 text-yellow-800 text-sm font-medium mb-6">
                <Lightbulb className="w-4 h-4 mr-2" />
                Smart career guidance powered by AI
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
                Turn Your Skills Into
                <br />
                <span className="text-blue-600">
                  Career Success
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-xl" style={{ lineHeight: '1.6' }}>
                Discover what jobs you're eligible for, identify skill gaps, and get AI-powered roadmaps 
                to land your dream career. From internships to freelancing - we've got you covered.
              </p>
            
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link to="/register">
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium text-lg group shadow-sm hover:shadow-md transition-all inline-flex items-center justify-center">
                    Get Started Free
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
                <Link to="/demo">
                  <button className="bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-lg font-medium text-lg transition-colors inline-flex items-center justify-center">
                    <Play className="w-5 h-5 mr-2" />
                    Watch Demo
                  </button>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center space-x-8 text-sm text-gray-600">
                <div className="flex items-center">
                  <div className="flex -space-x-2 mr-3">
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center">
                      <Users className="w-4 h-4 text-white" />
                    </div>
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-yellow-500 flex items-center justify-center">
                      <Target className="w-4 h-4 text-white" />
                    </div>
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center">
                      <Brain className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <span>Join 10,000+ students</span>
                </div>
                <div className="flex items-center">
                  <div className="flex text-yellow-500 mr-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span>4.9/5 rating</span>
                </div>
              </div>
            </motion.div>

            {/* Right Content - Hero Image */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative">
                {/* Main Hero Image */}
                <div className="relative bg-white rounded-lg shadow-lg p-6 border border-gray-200">
                  <img 
                    src="/studentimage.png" 
                    alt="Student learning and growing their career" 
                    className="w-full h-auto rounded-lg object-cover"
                  />
                </div>
                
                {/* Floating Success Card */}
                <div className="absolute -top-4 -right-4 bg-white rounded-lg shadow-lg p-4 border border-gray-200 max-w-xs">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="text-xl font-bold text-gray-900">95%</div>
                      <div className="text-xs text-gray-600">Success Rate</div>
                    </div>
                  </div>
                </div>
                
                {/* Floating Students Card */}
                <div className="absolute -bottom-4 -left-4 bg-white rounded-lg shadow-lg p-4 border border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="text-xl font-bold text-gray-900">10K+</div>
                      <div className="text-xs text-gray-600">Students</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Features Section - What we offer and why choose us */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto" style={{ lineHeight: '1.6' }}>
              Our comprehensive platform provides all the tools and insights you need to navigate your career journey successfully.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group"
              >
                <div className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-200 h-full">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600" style={{ lineHeight: '1.6' }}>
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works - Process explanation */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto" style={{ lineHeight: '1.6' }}>
              Get from skills to career in 4 simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                title: 'Input Your Skills',
                description: 'Tell us what you know - Python, Design, Marketing, or any other skills you have.',
                icon: Target
              },
              {
                step: '02',
                title: 'Get Career Matches',
                description: 'See which careers you\'re ready for and what skills you\'re missing for others.',
                icon: Brain
              },
              {
                step: '03',
                title: 'Follow AI Roadmap',
                description: 'Get a personalized learning path with resources, timelines, and projects.',
                icon: TrendingUp
              },
              {
                step: '04',
                title: 'Apply to Jobs',
                description: 'Find and apply to matching opportunities from our live job board.',
                icon: Briefcase
              }
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center group"
              >
                <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <item.icon className="w-7 h-7 text-white" />
                </div>
                <div className="text-sm font-medium text-blue-600 mb-2">{item.step}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600" style={{ lineHeight: '1.6' }}>
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Testimonials Section - Social proof and credibility */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              What Our Students Say
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Real stories from students who transformed their careers with SkillMapper
            </p>
          </div>

          {/* Student Reviews */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="flex text-yellow-500 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-gray-700 text-base mb-6" style={{ lineHeight: '1.6' }}>
                "SkillMapper completely changed my career trajectory. The AI-powered matching showed me opportunities I never knew existed, and the personalized roadmap made the transition seamless."
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full mr-3 bg-blue-600 flex items-center justify-center">
                  <span className="text-white font-medium text-sm">AT</span>
                </div>
                <div>
                  <div className="font-medium text-gray-900">Alex Thompson</div>
                  <div className="text-gray-600 text-sm">Marketing → Software Engineer</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="flex text-yellow-500 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-gray-700 text-base mb-6" style={{ lineHeight: '1.6' }}>
                "The job board feature was incredible. I got matched with companies that were specifically looking for my skill set. Landed 3 interviews in the first week!"
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full mr-3 bg-blue-600 flex items-center justify-center">
                  <span className="text-white font-medium text-sm">MG</span>
                </div>
                <div>
                  <div className="font-medium text-gray-900">Maria Garcia</div>
                  <div className="text-gray-600 text-sm">Student → Data Analyst</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Stats Section - Numbers and achievements */}
      <section className="py-24 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Trusted by Students Worldwide
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-12" style={{ lineHeight: '1.6' }}>
              Join thousands of students who have successfully navigated their career paths with {SITE_NAME}.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
              {stats.map((stat, index) => (
                <div key={stat.label} className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                    {stat.number}
                  </div>
                  <div className="text-blue-100 text-base">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <Link to="/register">
              <button className="bg-white text-blue-600 hover:bg-gray-50 px-8 py-3 rounded-lg font-medium text-lg shadow-sm hover:shadow-md transition-all">
                Start Your Journey
              </button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 6. Final CTA Section - Last chance to convert */}
      <section className="py-24 bg-gray-900">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Map Your Future?
            </h2>
            <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto" style={{ lineHeight: '1.6' }}>
              Join thousands of students who have successfully navigated their career paths with {SITE_NAME}.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link to="/register">
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium text-lg shadow-sm hover:shadow-md transition-all group inline-flex items-center">
                  Start Your Journey Today
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
              
              <div className="flex items-center text-gray-400">
                <div className="flex -space-x-2 mr-3">
                  <div className="w-8 h-8 rounded-full border-2 border-gray-600 bg-blue-600 flex items-center justify-center">
                    <span className="text-white text-xs font-medium">J</span>
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-gray-600 bg-yellow-500 flex items-center justify-center">
                    <span className="text-white text-xs font-medium">S</span>
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-gray-600 bg-blue-600 flex items-center justify-center">
                    <span className="text-white text-xs font-medium">A</span>
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-gray-600 bg-yellow-500 flex items-center justify-center">
                    <span className="text-white text-xs font-medium">+</span>
                  </div>
                </div>
                <span className="text-sm">Join 10,000+ students</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}