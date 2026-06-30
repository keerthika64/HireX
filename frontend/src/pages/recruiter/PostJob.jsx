import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const steps = ['Job Details', 'Requirements', 'Salary & Type', 'Preview']

const jobCategories = [
  'Technology', 'Design', 'Marketing', 'Finance',
  'Healthcare', 'Education', 'Sales', 'Engineering'
]

export default function PostJob() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    category: 'Technology', // ✅ added
    jobType: 'full-time', isUrgent: false,
    salary: { min: '', max: '', isNegotiable: false },
    experience: { min: 0, max: 5 },
    skills: [], requirements: [], responsibilities: [],
    deadline: '', perks: []
  })
  const [skillInput, setSkillInput] = useState('')
  const [reqInput, setReqInput] = useState('')
  const [perkInput, setPerkInput] = useState('')

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const addToArray = (key, val, setter) => {
    if (!val.trim()) return
    setForm(prev => ({ ...prev, [key]: [...prev[key], val.trim()] }))
    setter('')
  }

  const removeFromArray = (key, i) =>
    setForm(prev => ({ ...prev, [key]: prev[key].filter((_, idx) => idx !== i) }))

  const handleSubmit = async () => {
    setLoading(true)
    try {
      await api.post('/jobs', form)
      toast.success('Job posted successfully!')
      navigate('/recruiter/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Post a New Job</h1>
        <p className="text-gray-500 mt-1">Fill in the details to attract the right candidates</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {steps.map((s, i) => (
          <React.Fragment key={i}>
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => i < step && setStep(i)}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i <= step ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>{i + 1}</div>
              <span className={`text-sm font-medium hidden sm:block ${i === step ? 'text-primary-600' : 'text-gray-400'}`}>{s}</span>
            </div>
            {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${i < step ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`} />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 0: Job Details */}
      {step === 0 && (
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-gray-900 dark:text-white">Job Details</h2>
          <div>
            <label className="label">Job Title *</label>
            <input className="input" placeholder="e.g. Senior React Developer"
              value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div>
            <label className="label">Job Description *</label>
            <textarea className="input h-36 resize-none" placeholder="Describe the role, team, and what the candidate will work on..."
              value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div>
            <label className="label">Location *</label>
            <input className="input" placeholder="e.g. Bangalore, India or Remote"
              value={form.location} onChange={e => set('location', e.target.value)} />
          </div>
          {/* ✅ Category dropdown added */}
          <div>
            <label className="label">Category *</label>
            <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
              {jobCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="urgent" checked={form.isUrgent}
              onChange={e => set('isUrgent', e.target.checked)} className="w-4 h-4 accent-primary-600" />
            <label htmlFor="urgent" className="text-sm font-medium text-gray-700 dark:text-gray-300">Mark as Urgent Hiring</label>
          </div>
          <button onClick={() => { if (!form.title || !form.description || !form.location) return toast.error('Please fill all required fields'); setStep(1) }}
            className="btn-primary w-full py-3">Next →</button>
        </div>
      )}

      {/* Step 1: Requirements */}
      {step === 1 && (
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-gray-900 dark:text-white">Requirements & Skills</h2>
          <div>
            <label className="label">Required Skills</label>
            <div className="flex gap-2 mb-3">
              <input className="input flex-1" placeholder="e.g. React, TypeScript"
                value={skillInput} onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addToArray('skills', skillInput, setSkillInput)} />
              <button onClick={() => addToArray('skills', skillInput, setSkillInput)} className="btn-primary px-4"><Plus size={16} /></button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.skills.map((s, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-lg text-sm">
                  {s} <button onClick={() => removeFromArray('skills', i)}><Trash2 size={11} /></button>
                </span>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Requirements (one by one)</label>
            <div className="flex gap-2 mb-3">
              <input className="input flex-1" placeholder="e.g. 3+ years of React experience"
                value={reqInput} onChange={e => setReqInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addToArray('requirements', reqInput, setReqInput)} />
              <button onClick={() => addToArray('requirements', reqInput, setReqInput)} className="btn-primary px-4"><Plus size={16} /></button>
            </div>
            <ul className="space-y-2">
              {form.requirements.map((r, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="w-1.5 h-1.5 bg-primary-500 rounded-full flex-shrink-0" />
                  <span className="flex-1">{r}</span>
                  <button onClick={() => removeFromArray('requirements', i)} className="text-red-400 hover:text-red-600"><Trash2 size={13} /></button>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Min Experience (years)</label>
              <input type="number" className="input" min={0} value={form.experience.min}
                onChange={e => set('experience', { ...form.experience, min: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Max Experience (years)</label>
              <input type="number" className="input" min={0} value={form.experience.max}
                onChange={e => set('experience', { ...form.experience, max: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(0)} className="btn-secondary flex-1">← Back</button>
            <button onClick={() => setStep(2)} className="btn-primary flex-1">Next →</button>
          </div>
        </div>
      )}

      {/* Step 2: Salary & Type */}
      {step === 2 && (
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-gray-900 dark:text-white">Salary & Job Type</h2>
          <div>
            <label className="label">Job Type</label>
            <div className="grid grid-cols-3 gap-2">
              {['full-time', 'part-time', 'contract', 'internship', 'remote'].map(t => (
                <button key={t} type="button" onClick={() => set('jobType', t)}
                  className={`py-2 px-3 rounded-lg border-2 text-sm font-medium capitalize transition-all ${form.jobType === t ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Min Salary (₹/year)</label>
              <input type="number" className="input" placeholder="500000"
                value={form.salary.min} onChange={e => set('salary', { ...form.salary, min: e.target.value })} />
            </div>
            <div>
              <label className="label">Max Salary (₹/year)</label>
              <input type="number" className="input" placeholder="1200000"
                value={form.salary.max} onChange={e => set('salary', { ...form.salary, max: e.target.value })} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="negotiable" checked={form.salary.isNegotiable}
              onChange={e => set('salary', { ...form.salary, isNegotiable: e.target.checked })} className="w-4 h-4 accent-primary-600" />
            <label htmlFor="negotiable" className="text-sm text-gray-700 dark:text-gray-300">Salary is negotiable</label>
          </div>
          <div>
            <label className="label">Application Deadline</label>
            <input type="date" className="input" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
          </div>
          <div>
            <label className="label">Perks & Benefits</label>
            <div className="flex gap-2 mb-3">
              <input className="input flex-1" placeholder="e.g. Health insurance, Work from home"
                value={perkInput} onChange={e => setPerkInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addToArray('perks', perkInput, setPerkInput)} />
              <button onClick={() => addToArray('perks', perkInput, setPerkInput)} className="btn-primary px-4"><Plus size={16} /></button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.perks.map((p, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg text-sm">
                  {p} <button onClick={() => removeFromArray('perks', i)}><Trash2 size={11} /></button>
                </span>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="btn-secondary flex-1">← Back</button>
            <button onClick={() => setStep(3)} className="btn-primary flex-1">Preview →</button>
          </div>
        </div>
      )}

      {/* Step 3: Preview */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{form.title}</h2>
            <p className="text-gray-500 mb-4">{form.location} • {form.jobType} • 📂 {form.category} {form.isUrgent && '• 🚨 Urgent'}</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {form.skills.map(s => <span key={s} className="badge-primary">{s}</span>)}
            </div>
            {form.salary.min && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                💰 ₹{(form.salary.min / 100000).toFixed(1)}L - ₹{(form.salary.max / 100000).toFixed(1)}L PA
                {form.salary.isNegotiable && ' (Negotiable)'}
              </p>
            )}
            <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{form.description}</p>
            {form.requirements.length > 0 && (
              <div className="mt-4">
                <p className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Requirements:</p>
                <ul className="space-y-1">
                  {form.requirements.map((r, i) => <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2"><span className="text-green-500 mt-0.5">✓</span>{r}</li>)}
                </ul>
              </div>
            )}
            {form.perks.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {form.perks.map(p => <span key={p} className="badge-success">{p}</span>)}
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="btn-secondary flex-1">← Edit</button>
            <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1 py-3">
              {loading ? 'Posting...' : '🚀 Post Job'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}