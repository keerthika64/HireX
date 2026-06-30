import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Briefcase, Star, BookmarkCheck, TrendingUp, Zap, ChevronRight } from 'lucide-react'
import api from '../../utils/api'
import JobCard from '../../components/job/JobCard'
import { PageLoader } from '../../components/common/Loader'

export default function SeekerDashboard() {
  const { user } = useSelector(s => s.auth)
  const [applications, setApplications] = useState([])
  const [recommended, setRecommended] = useState([])
  const [aiTips, setAiTips] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/applications/mine'),
      api.get('/jobs/recommended'),
      api.get('/ai/profile-strength')
    ]).then(([apps, rec, ai]) => {
      setApplications(apps.data.applications || [])
      setRecommended(rec.data.jobs || [])
      setAiTips(ai.data.tips || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const stageColors = {
    applied: 'badge-gray', screened: 'badge-primary', interview: 'badge-warning',
    offer: 'badge-success', hired: 'badge-success', rejected: 'badge-danger'
  }

  const stats = [
    { label: 'Total Applied', value: applications.length, icon: <Briefcase size={20} />, color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600' },
    { label: 'In Progress', value: applications.filter(a => ['screened', 'interview', 'offer'].includes(a.stage)).length, icon: <TrendingUp size={20} />, color: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600' },
    { label: 'Profile Strength', value: `${user?.profileStrength || 0}%`, icon: <Star size={20} />, color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600' },
    { label: 'Interviews', value: applications.filter(a => a.stage === 'interview').length, icon: <Zap size={20} />, color: 'bg-green-50 dark:bg-green-900/20 text-green-600' }
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your job search</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <div key={i} className="card p-5">
            <div className={`inline-flex p-2 rounded-lg mb-3 ${s.color}`}>{s.icon}</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Applications */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Applications</h2>
            <Link to="/seeker/applications" className="text-sm text-primary-600 hover:underline flex items-center gap-1">View all <ChevronRight size={14} /></Link>
          </div>
          <div className="space-y-3">
            {applications.slice(0, 5).map(app => (
              <div key={app._id} className="card p-4 flex items-center gap-4">
                <img src={app.company?.logo || `https://ui-avatars.com/api/?name=${app.company?.name}&background=6366f1&color=fff`}
                  className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{app.job?.title}</p>
                  <p className="text-sm text-gray-500">{app.company?.name}</p>
                </div>
                <span className={stageColors[app.stage] || 'badge-gray'}>{app.stage}</span>
              </div>
            ))}
            {applications.length === 0 && (
              <div className="card p-8 text-center text-gray-500">
                <Briefcase size={32} className="mx-auto mb-3 text-gray-300" />
                <p>No applications yet</p>
                <Link to="/jobs" className="btn-primary inline-block mt-4 text-sm">Browse Jobs</Link>
              </div>
            )}
          </div>
        </div>

        {/* AI Tips */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">AI Profile Tips</h2>
          <div className="card p-5 mb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Profile Strength</span>
              <span className="text-sm font-bold text-primary-600">{user?.profileStrength || 0}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
              <div className="bg-primary-600 h-2 rounded-full transition-all" style={{ width: `${user?.profileStrength || 0}%` }} />
            </div>
            <div className="space-y-3">
              {aiTips.slice(0, 3).map((tip, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${tip.impact === 'high' ? 'bg-red-500' : tip.impact === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                  <p className="text-sm text-gray-600 dark:text-gray-400">{tip.tip}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Link to="/seeker/mock-interview" className="card p-4 flex items-center gap-3 hover:border-primary-300 transition-colors group">
              <span className="text-2xl">🎤</span>
              <div>
                <p className="font-medium text-gray-900 dark:text-white group-hover:text-primary-600 text-sm">Practice Interview</p>
                <p className="text-xs text-gray-500">AI-powered mock interviews</p>
              </div>
              <ChevronRight size={16} className="ml-auto text-gray-400" />
            </Link>
            <Link to="/seeker/resume-builder" className="card p-4 flex items-center gap-3 hover:border-primary-300 transition-colors group">
              <span className="text-2xl">📄</span>
              <div>
                <p className="font-medium text-gray-900 dark:text-white group-hover:text-primary-600 text-sm">Build Resume</p>
                <p className="text-xs text-gray-500">AI resume generator</p>
              </div>
              <ChevronRight size={16} className="ml-auto text-gray-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recommended Jobs */}
      {recommended.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recommended for You</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recommended.map(job => <JobCard key={job._id} job={job} />)}
          </div>
        </div>
      )}
    </div>
  )
}
