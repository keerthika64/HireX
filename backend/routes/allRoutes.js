// ============ applicationRoutes.js ============
const express = require('express')
const appRouter = express.Router()
const { protect, authorize } = require('../middlewares/authMiddleware')
const { applyJob, getSeekerApplications, getJobPipeline, updateStage, scheduleInterview, confirmInterview } = require('../controllers/applicationController')

appRouter.post('/', protect, authorize('seeker'), applyJob)
appRouter.get('/mine', protect, authorize('seeker'), getSeekerApplications)
appRouter.get('/pipeline/:jobId', protect, authorize('recruiter', 'company'), getJobPipeline)
appRouter.put('/:id/stage', protect, authorize('recruiter', 'company'), updateStage)
appRouter.put('/:id/schedule', protect, authorize('recruiter', 'company'), scheduleInterview)
appRouter.put('/:id/confirm', protect, authorize('seeker'), confirmInterview)

// ============ chatRoutes.js ============
const chatRouter = express.Router()
const { getMessages, sendMessage, getConversations } = require('../controllers/controllers')

chatRouter.get('/conversations', protect, getConversations)
chatRouter.get('/:userId', protect, getMessages)
chatRouter.post('/:userId', protect, sendMessage)

// ============ notificationRoutes.js ============
const notifRouter = express.Router()
const { getNotifications, markAllRead } = require('../controllers/controllers')

notifRouter.get('/', protect, getNotifications)
notifRouter.put('/read-all', protect, markAllRead)

// ============ companyRoutes.js ============
const companyRouter = express.Router()
const { createCompany, getCompany, updateCompany, uploadCompanyLogo } = require('../controllers/controllers')
const { uploadImage } = require('../config/cloudinary')

companyRouter.post('/', protect, createCompany)
companyRouter.get('/:id', getCompany)
companyRouter.put('/:id', protect, updateCompany)
companyRouter.put('/:id/logo', protect, uploadImage.single('logo'), uploadCompanyLogo)

// ============ reviewRoutes.js ============
const reviewRouter = express.Router()
const { addReview, getCompanyReviews } = require('../controllers/controllers')

reviewRouter.post('/', protect, authorize('seeker'), addReview)
reviewRouter.get('/company/:id', getCompanyReviews)

// ============ aiRoutes.js ============
const aiRouter = express.Router()
const { screenResume, mockInterview, buildResume, profileStrength, jobRecommendations } = require('../controllers/aiController')

aiRouter.post('/screen', protect, screenResume)
aiRouter.post('/mock-interview', protect, mockInterview)
aiRouter.post('/build-resume', protect, buildResume)
aiRouter.get('/profile-strength', protect, profileStrength)
aiRouter.get('/job-recommendations', protect, jobRecommendations)

// ============ analyticsRoutes.js ============
const analyticsRouter = express.Router()
const { getRecruiterAnalytics } = require('../controllers/controllers')
analyticsRouter.get('/recruiter', protect, authorize('recruiter', 'company'), getRecruiterAnalytics)

// ============ adminRoutes.js ============
const adminRouter = express.Router()
const { getPlatformStats, approveCompany, getAllUsers, toggleUserStatus } = require('../controllers/controllers')
adminRouter.get('/stats', protect, authorize('admin'), getPlatformStats)
adminRouter.put('/companies/:id/approve', protect, authorize('admin'), approveCompany)
adminRouter.get('/users', protect, authorize('admin'), getAllUsers)
adminRouter.put('/users/:id/toggle', protect, authorize('admin'), toggleUserStatus)

// ============ userRoutes.js ============
const userRouter = express.Router()
const { getProfile, updateProfile, uploadAvatar, uploadResume } = require('../controllers/controllers')
const { uploadImage: uploadImg, uploadResume: uploadRes } = require('../config/cloudinary')
userRouter.get('/profile', protect, getProfile)
userRouter.put('/profile', protect, updateProfile)
userRouter.put('/avatar', protect, uploadImg.single('avatar'), uploadAvatar)
userRouter.put('/resume', protect, uploadRes.single('resume'), uploadResume)

// ============ assessmentRoutes.js ============
const assessRouter = express.Router()
const { createAssessment, getAssessment, submitAssessment } = require('../controllers/assessmentController')
assessRouter.post('/', protect, authorize('recruiter', 'company'), createAssessment)
assessRouter.get('/:id', protect, getAssessment)
assessRouter.post('/:id/submit', protect, authorize('seeker'), submitAssessment)

module.exports = { appRouter, chatRouter, notifRouter, companyRouter, reviewRouter, aiRouter, analyticsRouter, adminRouter, userRouter, assessRouter }
