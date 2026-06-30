import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Building2, Users, Briefcase, Settings } from 'lucide-react'
import api from '../../utils/api'
import { PageLoader } from '../../components/common/Loader'

export default function CompanyDashboard() {
  const { user } = useSelector(s => s.auth)
  const [company, setCompany] = useState(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.company) {
      Promise.all([
        api.get(`/companies/${user.company}`),
        api.get('/analytics/recruiter')
      ]).then(([c, a]) => {
        setCompany(c.data.company)
        setStats(a.data)
      }).finally(() => setLoading(false))
    } else setLoading(false)
  }, [user])

  if (loading) return <PageLoader />

  if (!company) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <Building2 size={48} className="mx-auto text-gray-300 mb-4" />
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Company Profile Yet</h2>
      <p className="text-gray-500 mb-6">Create a company profile to start posting jobs</p>
      <Link to="/company/manage" className="btn-primary">Create Company Profile</Link>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <img src={company.logo || `https://ui-avatars.com/api/?name=${company.name}&background=6366f1&color=fff&size=64`}
            className="w-16 h-16 rounded-xl object-cover" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{company.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-gray-500">{company.industry}</span>
              {company.isApproved
                ? <span className="badge-success">✅ Verified</span>
                : <span className="badge-warning">⏳ Pending Approval</span>}
            </div>
          </div>
        </div>
        <Link to="/company/manage" className="btn-secondary flex items-center gap-2"><Settings size={16} />Edit Company</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Jobs', value: stats?.totalJobs || 0, icon: <Briefcase size={20} />, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Total Applicants', value: stats?.totalApplications || 0, icon: <Users size={20} />, color: 'text-green-600 bg-green-50 dark:bg-green-900/20' },
          { label: 'Company Rating', value: company.rating ? `${company.rating}/5` : 'No reviews', icon: '⭐', color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20' },
          { label: 'Team Members', value: company.recruiters?.length || 0, icon: <Users size={20} />, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' }
        ].map((s, i) => (
          <div key={i} className="card p-5">
            <div className={`inline-flex p-2 rounded-lg mb-3 ${typeof s.icon === 'string' ? '' : s.color}`}>{typeof s.icon === 'string' ? <span className="text-xl">{s.icon}</span> : s.icon}</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {[
              { label: 'Post a New Job', to: '/recruiter/post-job', icon: '➕' },
              { label: 'View Analytics', to: '/recruiter/analytics', icon: '📊' },
              { label: 'View Company Page', to: `/company/${user?.company}`, icon: '👁️' },
            ].map(a => (
              <Link key={a.to} to={a.to} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <span className="text-xl">{a.icon}</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Company Info</h2>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            {company.location && <p>📍 {company.location}</p>}
            {company.size && <p>👥 {company.size} employees</p>}
            {company.website && <p>🌐 <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">{company.website}</a></p>}
            {company.foundedYear && <p>📅 Founded {company.foundedYear}</p>}
            {company.reviewCount > 0 && <p>⭐ {company.rating}/5 from {company.reviewCount} reviews</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
