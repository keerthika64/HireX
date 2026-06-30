import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { fetchJobs } from '../redux/slices/jobSlice'
import { Search, Filter, MapPin, X } from 'lucide-react'
import JobCard from '../components/job/JobCard'
import { SkeletonCard, EmptyState } from '../components/common/Loader'
import api from '../utils/api'
import toast from 'react-hot-toast'

const jobTypes = ['full-time', 'part-time', 'contract', 'internship', 'remote']

export default function Jobs() {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const { jobs, isLoading, total, pages, currentPage } = useSelector(s => s.jobs)
  const { user } = useSelector(s => s.auth)
  const [savedJobs, setSavedJobs] = useState([])
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    jobType: '',
    salaryMin: '',
    category: searchParams.get('category') || '', // ✅ added
    page: 1
  })
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    dispatch(fetchJobs(filters))
    if (user?.role === 'seeker') {
      api.get('/jobs/saved').then(r => setSavedJobs(r.data.jobs?.map(j => j._id) || []))
    }
  }, [filters])

  const handleSave = async (jobId) => {
    if (!user) return toast.error('Please login to save jobs')
    try {
      const res = await api.put(`/jobs/${jobId}/save`)
      setSavedJobs(prev => res.data.saved ? [...prev, jobId] : prev.filter(id => id !== jobId))
      toast.success(res.data.saved ? 'Job saved!' : 'Job unsaved')
    } catch { toast.error('Failed to save job') }
  }

  const setFilter = (key, val) => setFilters(prev => ({ ...prev, [key]: val, page: 1 }))

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Find Jobs</h1>
        <p className="text-gray-500">{total} jobs available right now</p>
      </div>

      {/* Search bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 flex items-center card px-4 gap-2">
          <Search size={18} className="text-gray-400" />
          <input className="flex-1 py-3 bg-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400"
            placeholder="Job title, skill, or keyword..."
            value={filters.search} onChange={e => setFilter('search', e.target.value)} />
          {filters.search && <button onClick={() => setFilter('search', '')}><X size={16} className="text-gray-400" /></button>}
        </div>
        <div className="flex items-center card px-4 gap-2 sm:w-52">
          <MapPin size={18} className="text-gray-400" />
          <input className="flex-1 py-3 bg-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400"
            placeholder="Location" value={filters.location} onChange={e => setFilter('location', e.target.value)} />
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary flex items-center gap-2">
          <Filter size={16} /> Filters
        </button>
      </div>

      {/* ✅ Active category tag */}
      {filters.category && (
        <div className="flex items-center gap-2 mb-4">
          <span className="badge-primary">📂 {filters.category}</span>
          <button onClick={() => setFilter('category', '')}><X size={14} className="text-gray-400" /></button>
        </div>
      )}

      {/* Filters panel */}
      {showFilters && (
        <div className="card p-5 mb-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="label">Job Type</label>
            <select className="input" value={filters.jobType} onChange={e => setFilter('jobType', e.target.value)}>
              <option value="">All Types</option>
              {jobTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Min Salary (LPA)</label>
            <input type="number" className="input" placeholder="e.g. 500000"
              value={filters.salaryMin} onChange={e => setFilter('salaryMin', e.target.value)} />
          </div>
          <div className="flex items-end">
            <button onClick={() => setFilters({ search: '', location: '', jobType: '', salaryMin: '', category: '', page: 1 })}
              className="btn-secondary w-full">Clear Filters</button>
          </div>
        </div>
      )}

      {/* Job Type quick filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {jobTypes.map(t => (
          <button key={t} onClick={() => setFilter('jobType', filters.jobType === t ? '' : t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${filters.jobType === t ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary-400'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Job grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState icon="🔍" title="No jobs found" description="Try adjusting your search or filters" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map(job => (
            <JobCard key={job._id} job={job} saved={savedJobs.includes(job._id)} onSave={handleSave} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-10">
          {[...Array(pages)].map((_, i) => (
            <button key={i} onClick={() => setFilters(prev => ({ ...prev, page: i + 1 }))}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${currentPage === i + 1 ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}