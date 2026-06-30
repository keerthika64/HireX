import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { verifyOTP } from '../../redux/slices/authSlice'
import { ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'

export default function VerifyOTP() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { pendingUserId } = useSelector(s => s.auth)
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const inputs = useRef([])

  const handleChange = (val, i) => {
    if (!/^\d?$/.test(val)) return
    const newOtp = [...otp]
    newOtp[i] = val
    setOtp(newOtp)
    if (val && i < 5) inputs.current[i + 1]?.focus()
  }

  const handleKeyDown = (e, i) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) inputs.current[i - 1]?.focus()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const code = otp.join('')
    if (code.length < 6) return toast.error('Enter the 6-digit OTP')
    const res = await dispatch(verifyOTP({ userId: pendingUserId, otp: code }))
    if (res.meta.requestStatus === 'fulfilled') {
      toast.success('Account verified!')
      const role = res.payload.user.role
      navigate({ seeker: '/seeker/dashboard', recruiter: '/recruiter/dashboard' }[role] || '/')
    } else toast.error('Invalid or expired OTP')
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-gray-950">
      <div className="w-full max-w-md text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-2xl mb-6">
          <ShieldCheck size={32} className="text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Verify your email</h1>
        <p className="text-gray-500 mb-8">We sent a 6-digit OTP to your email. Enter it below.</p>
        <div className="card p-8">
          <form onSubmit={handleSubmit}>
            <div className="flex justify-center gap-3 mb-6">
              {otp.map((v, i) => (
                <input key={i} ref={el => inputs.current[i] = el} maxLength={1} value={v}
                  onChange={e => handleChange(e.target.value, i)}
                  onKeyDown={e => handleKeyDown(e, i)}
                  className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-primary-500 focus:outline-none transition-colors" />
              ))}
            </div>
            <button type="submit" className="btn-primary w-full py-3">Verify OTP</button>
          </form>
        </div>
      </div>
    </div>
  )
}
