import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { register } from '../../redux/slices/authSlice'
import { Briefcase } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isLoading } = useSelector(s => s.auth)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'seeker', company: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.role === 'recruiter' && !form.company.trim()) {
      return toast.error('Company name is required for recruiters')
    }
    const res = await dispatch(register(form))
    if (res.meta.requestStatus === 'fulfilled') {
      toast.success('Registration successful!')
      navigate('/recruiter/dashboard')
    } else toast.error(res.payload || 'Registration failed')
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-gray-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-600 rounded-2xl mb-4">
            <Briefcase size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Account</h1>
          <p className="text-gray-500 mt-1">Join HireX and find your dream job</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Full Name</label>
              <input className="input" placeholder="John Doe" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" placeholder="you@email.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input" placeholder="Min 8 characters" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} required minLength={8} />
            </div>
            <div>
              <label className="label">I am a...</label>
              <div className="grid grid-cols-2 gap-3">
                {[{ value: 'seeker', label: '👤 Job Seeker' }, { value: 'recruiter', label: '🏢 Recruiter' }].map(r => (
                  <button type="button" key={r.value} onClick={() => setForm({ ...form, role: r.value, company: '' })}
                    className={`py-2.5 px-4 rounded-lg border-2 text-sm font-medium transition-all ${form.role === r.value ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary-300'}`}>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {form.role === 'recruiter' && (
              <div>
                <label className="label">Company Name</label>
                <input className="input" placeholder="e.g. SMARK Solutions" value={form.company}
                  onChange={e => setForm({ ...form, company: e.target.value })} required />
              </div>
            )}

            <button type="submit" disabled={isLoading} className="btn-primary w-full py-3">
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account? <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}