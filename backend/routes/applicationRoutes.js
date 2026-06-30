const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middlewares/authMiddleware')
const { applyJob, getSeekerApplications, getJobPipeline, updateStage, scheduleInterview, confirmInterview } = require('../controllers/applicationController')

router.post('/', protect, authorize('seeker'), applyJob)
router.get('/mine', protect, authorize('seeker'), getSeekerApplications)
router.get('/pipeline/:jobId', protect, authorize('recruiter', 'company'), getJobPipeline)
router.put('/:id/stage', protect, authorize('recruiter', 'company'), updateStage)
router.put('/:id/schedule', protect, authorize('recruiter', 'company'), scheduleInterview)
router.put('/:id/confirm', protect, authorize('seeker'), confirmInterview)

module.exports = router
