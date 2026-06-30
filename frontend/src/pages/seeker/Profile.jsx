import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateUser } from '../../redux/slices/authSlice'
import { Camera, Upload, Plus, Trash2, Save } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

export default function SeekerProfile() {
  const { user } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const [form, setForm] = useState({
    name: '', phone: '', location: '', bio: '',
    skills: [], jobAlertPreferences: { enabled: false, roles: [], locations: [] }
  })
  const [skillInput, setSkillInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (user) setForm({
      name: user.name || '', phone: user.phone || '',
      location: user.location || '', bio: user.bio || '',
      skills: user.skills || [],
      jobAlertPreferences: user.jobAlertPreferences || { enabled: false, roles: [], locations: [] }
    })
  }, [user])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api.put('/users/profile', form)
      dispatch(updateUser(res.data.user))
      toast.success('Profile updated!')
    } catch { toast.error('Failed to update profile') }
    finally { setSaving(false) }
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('avatar', file)
    try {
      const res = await api.put('/users/avatar', fd)
      dispatch(updateUser({ avatar: res.data.avatar }))
      toast.success('Photo updated!')
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('resume', file)
    try {
      const res = await api.put('/users/resume', fd)
      dispatch(updateUser({ resumeUrl: res.data.resumeUrl }))
      toast.success('Resume uploaded!')
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  const addSkill = () => {
    if (!skillInput.trim() || form.skills.includes(skillInput.trim())) return
    setForm(prev => ({ ...prev, skills: [...prev.skills, skillInput.trim()] }))
    setSkillInput('')
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>
        <p className="text-gray-500 mt-1">Keep your profile updated to attract recruiters</p>
      </div>

      {/* Profile strength */}
      <div className="card p-5 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="font-medium text-gray-800 dark:text-gray-200">Profile Strength</span>
          <span className="text-primary-600 font-bold">{user?.profileStrength || 0}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
          <div className="bg-gradient-to-r from-primary-500 to-indigo-500 h-2.5 rounded-full transition-all"
            style={{ width: `${user?.profileStrength || 0}%` }} />
        </div>
        <p className="text-xs text-gray-500 mt-2">Complete your profile to stand out to recruiters</p>
      </div>

      {/* Avatar + Resume */}
      <div className="card p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5">Photo & Resume</h2>
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="relative">
            <img src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=6366f1&color=fff&size=96`}
              className="w-24 h-24 rounded-2xl object-cover" />
            <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700 transition-colors">
              <Camera size={14} className="text-white" />
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </label>
          </div>
          <div className="flex-1">
            <p className="font-medium text-gray-800 dark:text-gray-200 mb-1">Resume (PDF)</p>
            <p className="text-sm text-gray-500 mb-3">
              {user?.resumeUrl ? '✅ Resume uploaded' : '❌ No resume — add one to apply for jobs'}
            </p>
            <label className="btn-outline cursor-pointer inline-flex items-center gap-2 text-sm">
              <Upload size={14} /> {user?.resumeUrl ? 'Update Resume' : 'Upload Resume'}
              <input type="file" accept=".pdf" className="hidden" onChange={handleResumeUpload} />
            </label>
          </div>
        </div>
      </div>

      {/* Basic info */}
      <div className="card p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5">Basic Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Full Name</label>
            <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 9876543210" />
          </div>
          <div>
            <label className="label">Location</label>
            <input className="input" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="City, State" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Bio</label>
            <textarea className="input h-24 resize-none" value={form.bio}
              onChange={e => setForm({ ...form, bio: e.target.value })}
              placeholder="Brief description about yourself and what you're looking for..." />
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="card p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Skills</h2>
        <div className="flex gap-2 mb-4">
          <input className="input flex-1" placeholder="Add a skill (e.g. React, Python)"
            value={skillInput} onChange={e => setSkillInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addSkill()} />
          <button onClick={addSkill} className="btn-primary px-4"><Plus size={16} /></button>
        </div>
        <div className="flex flex-wrap gap-2">
          {form.skills.map(skill => (
            <span key={skill} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-lg text-sm font-medium">
              {skill}
              <button onClick={() => setForm(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }))}
                className="text-primary-400 hover:text-red-500 transition-colors">
                <Trash2 size={12} />
              </button>
            </span>
          ))}
          {form.skills.length === 0 && <p className="text-sm text-gray-400">No skills added yet</p>}
        </div>
      </div>

      {/* Job Alert Preferences */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Job Alert Preferences</h2>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={form.jobAlertPreferences.enabled}
              onChange={e => setForm(prev => ({ ...prev, jobAlertPreferences: { ...prev.jobAlertPreferences, enabled: e.target.checked } }))} />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:bg-primary-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
          </label>
        </div>
        {form.jobAlertPreferences.enabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Preferred Roles (comma separated)</label>
              <input className="input" placeholder="React Developer, Frontend Engineer"
                value={form.jobAlertPreferences.roles?.join(', ')}
                onChange={e => setForm(prev => ({ ...prev, jobAlertPreferences: { ...prev.jobAlertPreferences, roles: e.target.value.split(',').map(r => r.trim()).filter(Boolean) } }))} />
            </div>
            <div>
              <label className="label">Preferred Locations</label>
              <input className="input" placeholder="Bangalore, Remote"
                value={form.jobAlertPreferences.locations?.join(', ')}
                onChange={e => setForm(prev => ({ ...prev, jobAlertPreferences: { ...prev.jobAlertPreferences, locations: e.target.value.split(',').map(l => l.trim()).filter(Boolean) } }))} />
            </div>
          </div>
        )}
      </div>

      <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 px-8 py-3">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Profile'}
      </button>
    </div>
  )
}
