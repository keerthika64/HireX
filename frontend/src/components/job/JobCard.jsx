import React from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Clock, DollarSign, Bookmark, BookmarkCheck, Zap } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const jobTypeColors = {
  'full-time': 'badge-primary',
  'part-time': 'badge-warning',
  'contract': 'badge-gray',
  'internship': 'badge-success',
  'remote': 'badge-success'
}

export default function JobCard({ job, onSave, saved }) {
  return (
    <div className="card p-5 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 group">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <img
            src={job.company?.logo || `https://ui-avatars.com/api/?name=${job.company?.name}&background=6366f1&color=fff&size=48`}
            className="w-12 h-12 rounded-xl object-cover border border-gray-100 dark:border-gray-800"
            alt={job.company?.name}
          />
          <div>
            <Link to={`/jobs/${job._id}`} className="font-semibold text-gray-900 dark:text-gray-100 hover:text-primary-600 transition-colors line-clamp-1">
              {job.title}
            </Link>
            <Link to={`/company/${job.company?._id}`} className="text-sm text-gray-500 hover:text-primary-600 transition-colors">
              {job.company?.name}
            </Link>
          </div>
        </div>
        {onSave && (
          <button onClick={() => onSave(job._id)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-primary-600 flex-shrink-0">
            {saved ? <BookmarkCheck size={18} className="text-primary-600" /> : <Bookmark size={18} />}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-3">
        <span className="flex items-center gap-1"><MapPin size={13} />{job.location}</span>
        {job.salary?.min && (
          <span className="flex items-center gap-1">
            <DollarSign size={13} />
            {(job.salary.min / 100000).toFixed(1)}L - {(job.salary.max / 100000).toFixed(1)}L
          </span>
        )}
        <span className="flex items-center gap-1"><Clock size={13} />{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        <span className={jobTypeColors[job.jobType] || 'badge-gray'}>{job.jobType}</span>
        {job.isUrgent && <span className="badge bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 flex items-center gap-1"><Zap size={10} />Urgent</span>}
        {job.skills?.slice(0, 3).map(skill => (
          <span key={skill} className="badge-gray">{skill}</span>
        ))}
        {job.skills?.length > 3 && <span className="badge-gray">+{job.skills.length - 3}</span>}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{job.applicantsCount} applicants</span>
        <Link to={`/jobs/${job._id}`} className="btn-primary text-sm py-1.5 px-4">View Job</Link>
      </div>
    </div>
  )
}
