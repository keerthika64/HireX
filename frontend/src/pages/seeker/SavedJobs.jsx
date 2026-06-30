import React, { useEffect, useState } from 'react'
import api from '../../utils/api'
import JobCard from '../../components/job/JobCard'
import { PageLoader, EmptyState } from '../../components/common/Loader'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function SavedJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/jobs/saved').then(r => setJobs(r.data.jobs || [])).finally(() => setLoading(false))
  }, [])

  const handleUnsave = async (jobId) => {
    await api.put(`/jobs/${jobId}/save`)
    setJobs(prev => prev.filter(j => j._id !== jobId))
    toast.success('Job removed from saved')
  }

  if (loading) return <PageLoader />

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Saved Jobs</h1>
        <p className="text-gray-500 mt-1">{jobs.length} jobs saved</p>
      </div>
      {jobs.length === 0 ? (
        <EmptyState icon="🔖" title="No saved jobs" description="Save jobs while browsing to come back to them later"
          action={<Link to="/jobs" className="btn-primary">Browse Jobs</Link>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map(job => <JobCard key={job._id} job={job} saved onSave={handleUnsave} />)}
        </div>
      )}
    </div>
  )
}
