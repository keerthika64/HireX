import React, { useEffect, useState } from 'react'
import { Users, Building2, Briefcase, CheckCircle, XCircle } from 'lucide-react'
import api from '../../utils/api'
import { PageLoader } from '../../components/common/Loader'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [companies, setCompanies] = useState([])
  const [tab, setTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users')
    ]).then(([s, u]) => {
      setStats(s.data)
      setUsers(u.data.users || [])
    }).finally(() => setLoading(false))
  }, [])

  const approveCompany = async (id) => {
    try {
      await api.put(`/admin/companies/${id}/approve`)
      toast.success('Company approved!')
      const res = await api.get('/admin/stats')
      setStats(res.data)
    } catch { toast.error('Failed to approve') }
  }

  const toggleUser = async (id) => {
    try {
      const res = await api.put(`/admin/users/${id}/toggle`)
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: res.data.isActive } : u))
      toast.success('User status updated')
    } catch { toast.error('Failed to update') }
  }

  if (loading) return <PageLoader />

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Manage the HireX platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Users', value: stats?.totalUsers || 0, icon: <Users size={20} />, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Total Jobs', value: stats?.totalJobs || 0, icon: <Briefcase size={20} />, color: 'text-green-600 bg-green-50 dark:bg-green-900/20' },
          { label: 'Applications', value: stats?.totalApplications || 0, icon: <CheckCircle size={20} />, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
          { label: 'Pending Companies', value: stats?.pendingCompanies || 0, icon: <Building2 size={20} />, color: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20' }
        ].map((s, i) => (
          <div key={i} className="card p-5">
            <div className={`inline-flex p-2 rounded-lg mb-3 ${s.color}`}>{s.icon}</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {['overview', 'users', 'companies'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                {['User', 'Email', 'Role', 'Verified', 'Status', 'Action'].map(h => (
                  <th key={h} className="px-4 py-3 text-left font-medium text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <img src={u.avatar || `https://ui-avatars.com/api/?name=${u.name}&background=6366f1&color=fff`}
                        className="w-7 h-7 rounded-full" />
                      <span className="font-medium text-gray-900 dark:text-white">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3"><span className="badge-primary capitalize">{u.role}</span></td>
                  <td className="px-4 py-3">{u.isVerified ? <CheckCircle size={16} className="text-green-500" /> : <XCircle size={16} className="text-red-400" />}</td>
                  <td className="px-4 py-3"><span className={u.isActive ? 'badge-success' : 'badge-danger'}>{u.isActive ? 'Active' : 'Blocked'}</span></td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleUser(u._id)}
                      className={`text-xs px-3 py-1 rounded-lg font-medium ${u.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20' : 'bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900/20'}`}>
                      {u.isActive ? 'Block' : 'Unblock'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'overview' && (
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Platform Overview</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
              <div className="text-3xl font-bold text-primary-600">{stats?.totalUsers || 0}</div>
              <div className="text-sm text-gray-500 mt-1">Registered Users</div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
              <div className="text-3xl font-bold text-green-600">{stats?.totalJobs || 0}</div>
              <div className="text-sm text-gray-500 mt-1">Active Jobs</div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
              <div className="text-3xl font-bold text-purple-600">{stats?.totalApplications || 0}</div>
              <div className="text-sm text-gray-500 mt-1">Total Applications</div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
              <div className="text-3xl font-bold text-orange-600">{stats?.pendingCompanies || 0}</div>
              <div className="text-sm text-gray-500 mt-1">Pending Approvals</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
