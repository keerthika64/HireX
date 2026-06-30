import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Calendar, CheckCircle, Clock, XCircle, Briefcase } from 'lucide-react'
import api from '../../utils/api'
import { PageLoader, EmptyState } from '../../components/common/Loader'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

const stageConfig = {
  applied:   { label: 'Applied',   color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',       icon: <Clock size={13} /> },
  screened:  { label: 'Shortlisted', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',  icon: <CheckCircle size={13} /> },
  interview: { label: 'Interview',  color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300', icon: <Calendar size={13} /> },
  offer:     { label: 'Offer',      color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300', icon: <CheckCircle size={13} /> },
  hired:     { label: 'Hired 🎉',  color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300', icon: <CheckCircle size={13} /> },
  rejected:  { label: 'Rejected',  color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',        icon: <XCircle size={13} /> }
}

export default function SeekerApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selectedApp, setSelectedApp] = useState(null)

  useEffect(() => {
    api.get('/applications/mine')
      .then(r => setApplications(r.data.applications || []))
      .finally(() => setLoading(false))
  }, [])

  const confirmSlot = async (appId, slotIndex) => {
    try {
      await api.put(`/applications/${appId}/confirm`, { slotIndex })
      toast.success('Interview slot confirmed! Check your email for meeting link.')
      setSelectedApp(null)
      const r = await api.get('/applications/mine')
      setApplications(r.data.applications || [])
    } catch { toast.error('Failed to confirm slot') }
  }

  const filtered = filter === 'all' ? applications : applications.filter(a => a.stage === filter)

  if (loading) return <PageLoader />

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Applications</h1>
        <p className="text-gray-500 mt-1">{applications.length} total applications</p>
      </div>

      {/* Stage filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['all', 'applied', 'screened', 'interview', 'offer', 'hired', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${filter === s ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary-400'}`}>
            {s === 'all' ? `All (${applications.length})` : `${s} (${applications.filter(a => a.stage === s).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📋" title="No applications found" description="Apply to jobs to see them here"
          action={<Link to="/jobs" className="btn-primary">Browse Jobs</Link>} />
      ) : (
        <div className="space-y-4">
          {filtered.map(app => {
            const stage = stageConfig[app.stage] || stageConfig.applied
            return (
              <div key={app._id} className="card p-5">
                <div className="flex items-start gap-4">
                  <img src={app.company?.logo || `https://ui-avatars.com/api/?name=${app.company?.name}&background=6366f1&color=fff`}
                    className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{app.job?.title}</h3>
                        <p className="text-sm text-gray-500">{app.company?.name} • {app.job?.location}</p>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${stage.color}`}>
                        {stage.icon}{stage.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-500">
                      <span>Applied {formatDistanceToNow(new Date(app.createdAt), { addSuffix: true })}</span>
                      {app.aiScore > 0 && <span className="text-primary-600 font-medium">AI Score: {app.aiScore}/100</span>}
                      {app.testScore !== undefined && <span>Test: {app.testScore}%</span>}
                    </div>

                    {/* Interview slots */}
                    {app.stage === 'interview' && app.interviewSlots?.length > 0 && !app.confirmedInterviewDate && (
                      <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                        <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300 mb-3">📅 Please confirm your interview slot:</p>
                        <div className="flex flex-wrap gap-2">
                          {app.interviewSlots.map((slot, i) => (
                            <button key={i} onClick={() => confirmSlot(app._id, i)}
                              className="px-4 py-2 bg-white dark:bg-gray-800 border border-yellow-300 dark:border-yellow-700 rounded-lg text-sm hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-colors text-gray-800 dark:text-gray-200">
                              {new Date(slot.date).toLocaleDateString()} at {slot.time}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {app.confirmedInterviewDate && app.meetingLink && (
                      <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-green-800 dark:text-green-300">Interview confirmed: {new Date(app.confirmedInterviewDate).toDateString()}</p>
                        </div>
                        <a href={app.meetingLink} target="_blank" rel="noopener noreferrer"
                          className="btn-primary text-sm py-1.5 px-3">Join Meeting</a>
                      </div>
                    )}

                    {app.aiFeedback && (
                      <details className="mt-3">
                        <summary className="text-sm text-primary-600 cursor-pointer hover:underline">View AI Resume Feedback</summary>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">{app.aiFeedback}</p>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
