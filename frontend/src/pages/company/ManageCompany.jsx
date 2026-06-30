import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { updateUser } from '../../redux/slices/authSlice'
import { Upload, Save } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

export default function ManageCompany() {
  const { user } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const [form, setForm] = useState({
    name: '', description: '', website: '', industry: '',
    size: '11-50', location: '', foundedYear: '', perks: []
  })
  const [perkInput, setPerkInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [isNew, setIsNew] = useState(true)

  useEffect(() => {
    if (user?.company) {
      setIsNew(false)
      api.get(`/companies/${user.company}`).then(r => {
        const c = r.data.company
        setForm({ name: c.name || '', description: c.description || '', website: c.website || '', industry: c.industry || '', size: c.size || '11-50', location: c.location || '', foundedYear: c.foundedYear || '', perks: c.perks || [] })
      })
    }
  }, [user])

  const handleSave = async () => {
    setSaving(true)
    try {
      if (isNew) {
        const res = await api.post('/companies', form)
        dispatch(updateUser({ company: res.data.company._id, role: 'company' }))
        setIsNew(false)
        toast.success('Company profile created! Awaiting admin approval.')
      } else {
        await api.put(`/companies/${user.company}`, form)
        toast.success('Company profile updated!')
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleLogoUpload = async (e) => {
    const fd = new FormData()
    fd.append('logo', e.target.files[0])
    try {
      await api.put(`/companies/${user.company}/logo`, fd)
      toast.success('Logo updated!')
    } catch { toast.error('Upload failed') }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{isNew ? 'Create Company Profile' : 'Manage Company'}</h1>
        <p className="text-gray-500 mt-1">{isNew ? 'Set up your company to start posting jobs' : 'Update your company information'}</p>
      </div>

      {!isNew && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Company Logo</h2>
          <label className="btn-outline cursor-pointer inline-flex items-center gap-2">
            <Upload size={14} /> Upload Logo
            <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </label>
        </div>
      )}

      <div className="card p-6 space-y-5">
        <h2 className="font-semibold text-gray-900 dark:text-white">Company Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Company Name *</label>
            <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Acme Corp" />
          </div>
          <div>
            <label className="label">Industry</label>
            <input className="input" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} placeholder="Technology" />
          </div>
          <div>
            <label className="label">Website</label>
            <input className="input" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="https://acme.com" />
          </div>
          <div>
            <label className="label">Location</label>
            <input className="input" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Bangalore, India" />
          </div>
          <div>
            <label className="label">Company Size</label>
            <select className="input" value={form.size} onChange={e => setForm({ ...form, size: e.target.value })}>
              {['1-10', '11-50', '51-200', '201-500', '500+'].map(s => <option key={s} value={s}>{s} employees</option>)}
            </select>
          </div>
          <div>
            <label className="label">Founded Year</label>
            <input type="number" className="input" value={form.foundedYear} onChange={e => setForm({ ...form, foundedYear: e.target.value })} placeholder="2015" />
          </div>
        </div>
        <div>
          <label className="label">About the Company</label>
          <textarea className="input h-28 resize-none" value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            placeholder="Tell candidates about your company culture, mission, and what makes you special..." />
        </div>
        <div>
          <label className="label">Perks & Benefits</label>
          <div className="flex gap-2 mb-3">
            <input className="input flex-1" placeholder="e.g. Remote work, Health insurance"
              value={perkInput} onChange={e => setPerkInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && perkInput.trim()) { setForm(p => ({ ...p, perks: [...p.perks, perkInput.trim()] })); setPerkInput('') } }} />
            <button onClick={() => { if (perkInput.trim()) { setForm(p => ({ ...p, perks: [...p.perks, perkInput.trim()] })); setPerkInput('') } }}
              className="btn-primary px-4">+</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.perks.map((p, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg text-sm">
                {p}
                <button onClick={() => setForm(prev => ({ ...prev, perks: prev.perks.filter((_, idx) => idx !== i) }))} className="text-green-400 hover:text-red-500">×</button>
              </span>
            ))}
          </div>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 px-8 py-3">
          <Save size={16} /> {saving ? 'Saving...' : isNew ? 'Create Company' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}
