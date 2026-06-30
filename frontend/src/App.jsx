import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getProfile } from './redux/slices/authSlice'
import { useSocket } from './hooks/useSocket'

// Auth pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import VerifyOTP from './pages/auth/VerifyOTP'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'

// Public pages
import Home from './pages/Home'
import Jobs from './pages/Jobs'
import JobDetail from './pages/JobDetail'
import CompanyPage from './pages/CompanyPage'

// Seeker pages
import SeekerDashboard from './pages/seeker/Dashboard'
import SeekerProfile from './pages/seeker/Profile'
import SeekerApplications from './pages/seeker/Applications'
import MockInterview from './pages/seeker/MockInterview'
import ResumeBuilder from './pages/seeker/ResumeBuilder'
import SavedJobs from './pages/seeker/SavedJobs'

// Recruiter pages
import RecruiterDashboard from './pages/recruiter/Dashboard'
import PostJob from './pages/recruiter/PostJob'
import Pipeline from './pages/recruiter/Pipeline'
import Analytics from './pages/recruiter/Analytics'

// Company pages
import CompanyDashboard from './pages/company/Dashboard'
import ManageCompany from './pages/company/ManageCompany'

// Admin pages
import AdminDashboard from './pages/admin/Dashboard'

// Shared pages
import Chat from './pages/Chat'
import Notifications from './pages/Notifications'

// Layout
import Navbar from './components/common/Navbar'
import ProtectedRoute from './components/common/ProtectedRoute'

export default function App() {
  const dispatch = useDispatch()
  const { accessToken } = useSelector(state => state.auth)
  useSocket()

  useEffect(() => {
    if (accessToken) dispatch(getProfile())
  }, [accessToken])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/company/:id" element={<CompanyPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Seeker */}
        <Route path="/seeker/dashboard" element={<ProtectedRoute role="seeker"><SeekerDashboard /></ProtectedRoute>} />
        <Route path="/seeker/profile" element={<ProtectedRoute role="seeker"><SeekerProfile /></ProtectedRoute>} />
        <Route path="/seeker/applications" element={<ProtectedRoute role="seeker"><SeekerApplications /></ProtectedRoute>} />
        <Route path="/seeker/mock-interview" element={<ProtectedRoute role="seeker"><MockInterview /></ProtectedRoute>} />
        <Route path="/seeker/resume-builder" element={<ProtectedRoute role="seeker"><ResumeBuilder /></ProtectedRoute>} />
        <Route path="/seeker/saved-jobs" element={<ProtectedRoute role="seeker"><SavedJobs /></ProtectedRoute>} />

        {/* Recruiter */}
        <Route path="/recruiter/dashboard" element={<ProtectedRoute role="recruiter"><RecruiterDashboard /></ProtectedRoute>} />
        <Route path="/recruiter/post-job" element={<ProtectedRoute role="recruiter"><PostJob /></ProtectedRoute>} />
        <Route path="/recruiter/pipeline/:jobId" element={<ProtectedRoute role="recruiter"><Pipeline /></ProtectedRoute>} />
        <Route path="/recruiter/analytics" element={<ProtectedRoute role="recruiter"><Analytics /></ProtectedRoute>} />

        {/* Company */}
        <Route path="/company/dashboard" element={<ProtectedRoute role="company"><CompanyDashboard /></ProtectedRoute>} />
        <Route path="/company/manage" element={<ProtectedRoute role="company"><ManageCompany /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />

        {/* Shared */}
        <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/chat/:userId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  )
}
