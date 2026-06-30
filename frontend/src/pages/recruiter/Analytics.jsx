import React, { useEffect, useState } from 'react'
import { Bar, Pie, Line, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js'
import api from '../../utils/api'
import { PageLoader } from '../../components/common/Loader'
import { TrendingUp, Users, Briefcase, Clock } from 'lucide-react'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend)

const chartOptions = {
  responsive: true,
  plugins: { legend: { position: 'bottom' } },
  scales: { y: { beginAtZero: true } }
}

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/recruiter').then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const stageData = {
    labels: data?.stageStats?.map(s => s._id) || [],
    datasets: [{
      label: 'Applicants',
      data: data?.stageStats?.map(s => s.count) || [],
      backgroundColor: ['#6366f1', '#22c55e', '#f59e0b', '#8b5cf6', '#10b981', '#ef4444'],
      borderRadius: 8
    }]
  }

  const skillData = {
    labels: data?.skillDemand?.map(s => s._id) || [],
    datasets: [{
      label: 'Jobs requiring this skill',
      data: data?.skillDemand?.map(s => s.count) || [],
      backgroundColor: '#6366f1',
      borderRadius: 8
    }]
  }

  const pipelineData = {
    labels: data?.stageStats?.map(s => s._id) || [],
    datasets: [{
      data: data?.stageStats?.map(s => s.count) || [],
      backgroundColor: ['#6366f1', '#22c55e', '#f59e0b', '#8b5cf6', '#10b981', '#ef4444'],
      borderWidth: 0
    }]
  }

  const stats = [
    { label: 'Total Jobs', value: data?.totalJobs || 0, icon: <Briefcase size={20} />, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Total Applicants', value: data?.totalApplications || 0, icon: <Users size={20} />, color: 'text-green-600 bg-green-50 dark:bg-green-900/20' },
    { label: 'Total Views', value: data?.jobViews || 0, icon: <TrendingUp size={20} />, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Avg Days to Hire', value: data?.avgTimeToHire || 0, icon: <Clock size={20} />, color: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20' }
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Recruitment Analytics</h1>
        <p className="text-gray-500 mt-1">Insights to help you hire better and faster</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Stage Distribution */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Pipeline Stage Distribution</h2>
          {data?.stageStats?.length > 0
            ? <Bar data={stageData} options={chartOptions} />
            : <div className="text-center text-gray-400 py-8">No data yet</div>}
        </div>

        {/* Pipeline Doughnut */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Applicant Stages</h2>
          {data?.stageStats?.length > 0
            ? <div className="max-w-[280px] mx-auto"><Doughnut data={pipelineData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} /></div>
            : <div className="text-center text-gray-400 py-8">No data yet</div>}
        </div>
      </div>

      {/* Top Skills */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Most In-Demand Skills</h2>
        {data?.skillDemand?.length > 0
          ? <Bar data={skillData} options={{ ...chartOptions, indexAxis: 'y' }} />
          : <div className="text-center text-gray-400 py-8">No skill data available</div>}
      </div>
    </div>
  )
}
