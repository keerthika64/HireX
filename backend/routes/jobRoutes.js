const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middlewares/authMiddleware')
const { createJob, getJobs, getJob, updateJob, deleteJob, getRecruiterJobs, getRecommendedJobs, toggleSaveJob, getSavedJobs } = require('../controllers/jobController')

router.get('/', getJobs)
router.get('/recommended', protect, getRecommendedJobs)
router.get('/recruiter', protect, authorize('recruiter', 'company'), getRecruiterJobs)
router.get('/saved', protect, authorize('seeker'), getSavedJobs)
router.get('/:id', getJob)
router.post('/', protect, authorize('recruiter', 'company'), createJob)
router.put('/:id', protect, authorize('recruiter', 'company'), updateJob)
router.delete('/:id', protect, authorize('recruiter', 'company'), deleteJob)
router.put('/:id/save', protect, authorize('seeker'), toggleSaveJob)

module.exports = router
