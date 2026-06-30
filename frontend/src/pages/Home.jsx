import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, MapPin, Users, Briefcase, Building2, ArrowRight, Star } from 'lucide-react'
import { motion } from 'framer-motion'
import api from '../utils/api'
import JobCard from '../components/job/JobCard'

const stats = [
  { icon: <Briefcase size={22} />, value: '10,000+', label: 'Active Jobs' },
  { icon: <Users size={22} />, value: '50,000+', label: 'Job Seekers' },
  { icon: <Building2 size={22} />, value: '2,000+', label: 'Companies' },
  { icon: <Star size={22} />, value: '95%', label: 'Success Rate' }
]

const categories = [
  { name: 'Technology', icon: '💻', count: '2,400+' },
  { name: 'Design', icon: '🎨', count: '800+' },
  { name: 'Marketing', icon: '📈', count: '1,200+' },
  { name: 'Finance', icon: '💰', count: '900+' },
  { name: 'Healthcare', icon: '🏥', count: '600+' },
  { name: 'Education', icon: '📚', count: '400+' },
  { name: 'Sales', icon: '🤝', count: '1,100+' },
  { name: 'Engineering', icon: '⚙️', count: '1,800+' }
]

const features = [
  {
    icon: '🤖',
    title: 'AI Resume Builder',
    desc: 'Build a professional resume with our easy-to-use builder and download it instantly as a PDF.',
    link: '/seeker/resume-builder', // ✅ correct route
    color: 'from-blue-500 to-indigo-500'
  },
  {
    icon: '🎯',
    title: 'Smart Job Matching',
    desc: 'Get personalized job recommendations based on your skills, experience, and preferences every day.',
    link: '/jobs', // ✅ correct route
    color: 'from-pink-500 to-rose-500'
  },
  {
    icon: '🎤',
    title: 'Mock Interview AI',
    desc: 'Practice with AI-generated interview questions for your target role and get scored feedback instantly.',
    link: '/seeker/mock-interview', // ✅ correct route
    color: 'from-violet-500 to-purple-500'
  }
]

export default function Home() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [featuredJobs, setFeaturedJobs] = useState([])

  useEffect(() => {
    api.get('/jobs?limit=6&sort=-createdAt').then(r => setFeaturedJobs(r.data.jobs || []))
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/jobs?search=${search}&location=${location}`)
  }

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-indigo-800 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-block bg-white/20 text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6">
              🚀 AI-Powered Job Platform
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Find Your Dream Job<br />
              <span className="text-primary-200">Faster with AI</span>
            </h1>
            <p className="text-lg text-primary-100 mb-10 max-w-2xl mx-auto">
              HireX uses AI to match you with the perfect job, screen your resume, and prepare you for interviews — all in one place.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
              <div className="flex-1 flex items-center bg-white rounded-xl px-4 gap-2">
                <Search size={18} className="text-gray-400 flex-shrink-0" />
                <input
                  value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Job title, skill, or keyword..."
                  className="w-full py-3.5 text-gray-900 bg-transparent outline-none placeholder-gray-400"
                />
              </div>
              <div className="flex items-center bg-white rounded-xl px-4 gap-2 sm:w-48">
                <MapPin size={18} className="text-gray-400 flex-shrink-0" />
                <input
                  value={location} onChange={e => setLocation(e.target.value)}
                  placeholder="Location"
                  className="w-full py-3.5 text-gray-900 bg-transparent outline-none placeholder-gray-400"
                />
              </div>
              <button type="submit" className="bg-white text-primary-600 font-semibold px-8 py-3.5 rounded-xl hover:bg-primary-50 transition-colors">
                Search
              </button>
            </form>

            <div className="flex flex-wrap justify-center gap-3 mt-5 text-sm text-primary-200">
              <span>Popular:</span>
              {['React Developer', 'UI Designer', 'Data Analyst', 'Product Manager'].map(t => (
                <button key={t} onClick={() => navigate(`/jobs?search=${t}`)} className="hover:text-white underline transition-colors">{t}</button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-xl mb-3">
                {s.icon}
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Browse by Category</h2>
          <p className="text-gray-500">Explore thousands of jobs across all industries</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((c, i) => (
            <motion.button key={i} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
              onClick={() => navigate(`/jobs?category=${c.name}`)}
              className="card p-5 text-center hover:border-primary-300 hover:shadow-md transition-all duration-200 group cursor-pointer">
              <div className="text-3xl mb-3">{c.icon}</div>
              <div className="font-semibold text-gray-800 dark:text-gray-200 group-hover:text-primary-600 transition-colors">{c.name}</div>
              <div className="text-sm text-gray-400 mt-1">{c.count} jobs</div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="bg-gray-50 dark:bg-gray-900/50 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Latest Jobs</h2>
              <p className="text-gray-500">Fresh opportunities posted today</p>
            </div>
            <Link to="/jobs" className="btn-outline flex items-center gap-2 hidden sm:flex">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredJobs.map(job => <JobCard key={job._id} job={job} />)}
          </div>
          <div className="text-center mt-8">
            <Link to="/jobs" className="btn-primary inline-flex items-center gap-2">
              Browse All Jobs <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ✅ Why HireX - Updated with hover + navigation */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Why HireX?</h2>
          <p className="text-gray-500">We do more than just list jobs</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <Link key={i} to={f.link}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card p-6 text-center hover:shadow-lg transition-all duration-200 hover:-translate-y-1 group cursor-pointer hover:border-primary-300"
              >
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-primary-600 transition-colors">
                  {f.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed mb-4">{f.desc}</p>
                {/* ✅ Try Now button - hover-ல appear ஆகும் */}
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
                  Try Now <ArrowRight size={14} />
                </span>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-600 to-indigo-600 text-white py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Land Your Dream Job?</h2>
          <p className="text-primary-100 mb-8">Join 50,000+ job seekers who found their perfect role on HireX</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-primary-600 font-semibold px-8 py-3.5 rounded-xl hover:bg-primary-50 transition-colors">
              Get Started Free
            </Link>
            <Link to="/jobs" className="border border-white/40 text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors">
              Browse Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10 px-4 text-center text-sm">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-6 h-6 bg-primary-600 rounded-md flex items-center justify-center">
            <Briefcase size={14} className="text-white" />
          </div>
          <span className="text-white font-bold text-lg">HireX</span>
        </div>
        <p>© 2026  HireX. Built with MERN Stack + AI.</p>
      </footer>
    </div>
  )
}