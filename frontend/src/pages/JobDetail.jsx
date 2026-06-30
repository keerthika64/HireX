import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { MapPin, Clock, DollarSign, Briefcase, Users, Star, ExternalLink, CheckCircle, Zap } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { PageLoader } from '../components/common/Loader'

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useSelector(s => s.auth)
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [showApplyModal, setShowApplyModal] = useState(false)

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then(r => setJob(r.data.job))
      .catch(() => toast.error('Job not found'))
      .finally(() => setLoading(false))

    if (user?.role === 'seeker') {
      api.get('/applications/mine').then(r => {
        setApplied(r.data.applications.some(a => a.job?._id === id))
      })
    }
  }, [id])

  const handleApply = async () => {
    if (!user) return navigate('/login')
    if (!user.resumeUrl) return toast.error('Please upload your resume in Profile first')
    setApplying(true)
    try {
      await api.post('/applications', { jobId: id, coverLetter })
      setApplied(true)
      setShowApplyModal(false)
      toast.success('Application submitted successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply')
    } finally { setApplying(false) }
  }

  if (loading) return <PageLoader />
  if (!job) return <div className="text-center py-20 text-gray-500">Job not found</div>

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job header */}
          <div className="card p-6">
            <div className="flex items-start gap-4 mb-5">
              <img src={job.company?.logo || `https://ui-avatars.com/api/?name=${job.company?.name}&background=6366f1&color=fff&size=64`}
                className="w-16 h-16 rounded-xl object-cover border border-gray-100 dark:border-gray-800" />
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{job.title}</h1>
                <Link to={`/company/${job.company?._id}`} className="text-primary-600 hover:underline font-medium">{job.company?.name}</Link>
                <div className="flex flex-wrap gap-3 mt-3 text-sm text-gray-500">
                  <span className="flex items-center gap-1"><MapPin size={14} />{job.location}</span>
                  <span className="flex items-center gap-1"><Briefcase size={14} />{job.jobType}</span>
                  {job.salary?.min && <span className="flex items-center gap-1"><DollarSign size={14} />{(job.salary.min/100000).toFixed(1)}L - {(job.salary.max/100000).toFixed(1)}L PA</span>}
                  <span className="flex items-center gap-1"><Users size={14} />{job.applicantsCount} applicants</span>
                  <span className="flex items-center gap-1"><Clock size={14} />{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="badge-primary">{job.jobType}</span>
              {job.isUrgent && <span className="badge bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300 flex items-center gap-1"><Zap size={10} />Urgent Hiring</span>}
              {job.experience && <span className="badge-gray">{job.experience.min}-{job.experience.max} yrs exp</span>}
            </div>
          </div>

          {/* Description */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Job Description</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">{job.description}</p>
          </div>

          {/* Requirements */}
          {job.requirements?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Requirements</h2>
              <ul className="space-y-2">
                {job.requirements.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                    <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Skills */}
          {job.skills?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Skills Required</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map(skill => (
                  <span key={skill} className="px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-lg text-sm font-medium">{skill}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Apply card */}
          <div className="card p-5 sticky top-24">
            {applied ? (
              <div className="text-center py-2">
                <CheckCircle size={36} className="text-green-500 mx-auto mb-3" />
                <p className="font-semibold text-gray-900 dark:text-white">Application Submitted!</p>
                <p className="text-sm text-gray-500 mt-1">Track it in your dashboard</p>
                <Link to="/seeker/applications" className="btn-outline w-full mt-4 block text-center">View Applications</Link>
              </div>
            ) : (
              <>
                <div className="text-center mb-4">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{job.salary?.min ? `₹${(job.salary.min/100000).toFixed(1)}L - ₹${(job.salary.max/100000).toFixed(1)}L` : 'Salary negotiable'}</p>
                  <p className="text-sm text-gray-500">Per Annum</p>
                </div>
                <button onClick={() => user?.role === 'seeker' ? setShowApplyModal(true) : navigate('/login')}
                  className="btn-primary w-full py-3 text-base">
                  {user?.role === 'seeker' ? 'Apply Now' : 'Login to Apply'}
                </button>
                {job.deadline && <p className="text-xs text-center text-gray-400 mt-3">Apply before {new Date(job.deadline).toLocaleDateString()}</p>}
              </>
            )}
          </div>

          {/* Company info */}
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">About the Company</h3>
            <div className="flex items-center gap-3 mb-3">
              <img src={job.company?.logo || `https://ui-avatars.com/api/?name=${job.company?.name}&background=6366f1&color=fff`}
                className="w-10 h-10 rounded-lg" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{job.company?.name}</p>
                <p className="text-sm text-gray-500">{job.company?.industry}</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-3">{job.company?.description}</p>
            <div className="text-sm text-gray-500 space-y-1">
              {job.company?.size && <p>👥 {job.company.size} employees</p>}
              {job.company?.location && <p>📍 {job.company.location}</p>}
              {job.company?.rating > 0 && <p>⭐ {job.company.rating}/5 rating</p>}
            </div>
            <Link to={`/company/${job.company?._id}`} className="btn-outline w-full mt-4 block text-center text-sm">View Company Profile</Link>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="card p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Apply for {job.title}</h2>
            <p className="text-sm text-gray-500 mb-4">Your saved resume will be sent automatically.</p>
            <div className="mb-4">
              <label className="label">Cover Letter (optional)</label>
              <textarea className="input h-32 resize-none" placeholder="Tell them why you're a great fit..."
                value={coverLetter} onChange={e => setCoverLetter(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowApplyModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleApply} disabled={applying} className="btn-primary flex-1">
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
