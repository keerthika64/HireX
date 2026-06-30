import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Users, TrendingUp, Eye, Plus, ChevronRight } from 'lucide-react'
import api from '../../utils/api'
import { PageLoader } from '../../components/common/Loader'

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/jobs/recruiter'), api.get('/analytics/recruiter')])
      .then(([j, a]) => { setJobs(j.data.jobs || []); setAnalytics(a.data) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const stats = [
    { label: 'Active Jobs', value: jobs.filter(j => j.status === 'active').length, icon: <Briefcase size={20} />, color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600' },
    { label: 'Total Applicants', value: analytics?.totalApplications || 0, icon: <Users size={20} />, color: 'bg-green-50 dark:bg-green-900/20 text-green-600' },
    { label: 'Total Views', value: analytics?.jobViews || 0, icon: <Eye size={20} />, color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600' },
    { label: 'Avg. Time to Hire', value: `${analytics?.avgTimeToHire || 0} days`, icon: <TrendingUp size={20} />, color: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600' }
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Recruiter Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your job postings and candidates</p>
        </div>
        <Link to="/recruiter/post-job" className="btn-primary flex items-center gap-2"><Plus size={16} />Post Job</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <div key={i} className="card p-5">
            <div className={`inline-flex p-2 rounded-lg mb-3 ${s.color}`}>{s.icon}</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your Job Postings</h2>
        <Link to="/recruiter/analytics" className="text-sm text-primary-600 hover:underline flex items-center gap-1">View Analytics <ChevronRight size={14} /></Link>
      </div>

      <div className="space-y-3">
        {jobs.map(job => (
          <div key={job._id} className="card p-5 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-gray-900 dark:text-white">{job.title}</h3>
                <span className={`badge ${job.status === 'active' ? 'badge-success' : 'badge-gray'}`}>{job.status}</span>
                {job.isUrgent && <span className="badge badge-danger">Urgent</span>}
              </div>
              <div className="flex gap-4 mt-1 text-sm text-gray-500">
                <span>{job.applicantsCount} applicants</span>
                <span>{job.views} views</span>
                <span>{job.location}</span>
              </div>
            </div>
            <Link to={`/recruiter/pipeline/${job._id}`} className="btn-outline text-sm flex-shrink-0">View Pipeline</Link>
          </div>
        ))}
        {jobs.length === 0 && (
          <div className="card p-12 text-center">
            <Briefcase size={40} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 mb-4">No jobs posted yet</p>
            <Link to="/recruiter/post-job" className="btn-primary">Post Your First Job</Link>
          </div>
        )}
      </div>
    </div>
  )
}
