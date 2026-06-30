// ResumeBuilder.jsx
import React, { useState } from 'react'
import { FileText, Download } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

export function ResumeBuilder() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    personalInfo: { name: '', email: '', phone: '', location: '' },
    objective: '',
    skills: '',
    experience: [{ title: '', company: '', duration: '', description: '' }],
    education: [{ degree: '', school: '', year: '' }]
  })
  const [html, setHtml] = useState('')
  const [loading, setLoading] = useState(false)

  const generate = async () => {
    setLoading(true)
    try {
      const res = await api.post('/ai/build-resume', {
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean)
      })
      setHtml(res.data.html)
      setStep(3)
    } catch { toast.error('Failed to generate resume') }
    finally { setLoading(false) }
  }

  const download = () => {
    const blob = new Blob([`<!DOCTYPE html><html><head><style>body{font-family:Arial,sans-serif;max-width:800px;margin:auto;padding:40px;}</style></head><body>${html}</body></html>`], { type: 'text/html' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'resume.html'
    a.click()
    toast.success('Resume downloaded! Open in browser and print as PDF.')
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Resume Builder</h1>
        <p className="text-gray-500 mt-1">Fill in your details and AI will generate a professional resume</p>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8">
        {['Personal Info', 'Experience & Skills', 'Preview'].map((s, i) => (
          <React.Fragment key={i}>
            <div className={`flex items-center gap-2 ${i + 1 <= step ? 'text-primary-600' : 'text-gray-400'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i + 1 <= step ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>{i + 1}</div>
              <span className="text-sm font-medium hidden sm:block">{s}</span>
            </div>
            {i < 2 && <div className={`flex-1 h-0.5 ${i + 1 < step ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`} />}
          </React.Fragment>
        ))}
      </div>

      {step === 1 && (
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">Personal Information</h2>
          {['name', 'email', 'phone', 'location'].map(field => (
            <div key={field}>
              <label className="label capitalize">{field}</label>
              <input className="input" placeholder={field === 'location' ? 'City, State' : ''}
                value={form.personalInfo[field]}
                onChange={e => setForm(prev => ({ ...prev, personalInfo: { ...prev.personalInfo, [field]: e.target.value } }))} />
            </div>
          ))}
          <div>
            <label className="label">Career Objective</label>
            <textarea className="input h-24 resize-none" placeholder="Brief professional summary..."
              value={form.objective} onChange={e => setForm(prev => ({ ...prev, objective: e.target.value }))} />
          </div>
          <button onClick={() => setStep(2)} className="btn-primary w-full">Next →</button>
        </div>
      )}

      {step === 2 && (
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-gray-900 dark:text-white">Skills & Experience</h2>
          <div>
            <label className="label">Skills (comma separated)</label>
            <input className="input" placeholder="React, Node.js, MongoDB, Tailwind CSS"
              value={form.skills} onChange={e => setForm(prev => ({ ...prev, skills: e.target.value }))} />
          </div>
          {form.experience.map((exp, i) => (
            <div key={i} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-3">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Experience {i + 1}</p>
              {['title', 'company', 'duration'].map(f => (
                <div key={f}><label className="label capitalize">{f}</label>
                  <input className="input" placeholder={f === 'duration' ? 'Jan 2023 - Present' : ''}
                    value={exp[f]} onChange={e => {
                      const newExp = [...form.experience]
                      newExp[i][f] = e.target.value
                      setForm(prev => ({ ...prev, experience: newExp }))
                    }} /></div>
              ))}
              <div><label className="label">Description</label>
                <textarea className="input h-20 resize-none" placeholder="Key responsibilities..."
                  value={exp.description} onChange={e => {
                    const newExp = [...form.experience]
                    newExp[i].description = e.target.value
                    setForm(prev => ({ ...prev, experience: newExp }))
                  }} /></div>
            </div>
          ))}
          <button onClick={() => setForm(prev => ({ ...prev, experience: [...prev.experience, { title: '', company: '', duration: '', description: '' }] }))}
            className="btn-secondary text-sm">+ Add Experience</button>
          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="btn-secondary flex-1">← Back</button>
            <button onClick={generate} disabled={loading} className="btn-primary flex-1">
              {loading ? 'Generating...' : '✨ Generate Resume'}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="card p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText size={20} className="text-primary-600" />
              <span className="font-medium text-gray-900 dark:text-white">Your AI Resume is Ready!</span>
            </div>
            <button onClick={download} className="btn-primary flex items-center gap-2 text-sm"><Download size={14} />Download</button>
          </div>
          <div className="card p-6 overflow-auto max-h-[600px]">
            <div dangerouslySetInnerHTML={{ __html: html }} className="prose prose-sm max-w-none" />
          </div>
          <button onClick={() => setStep(1)} className="btn-secondary">Edit Details</button>
        </div>
      )}
    </div>
  )
}

export default ResumeBuilder
