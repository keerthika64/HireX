const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middlewares/authMiddleware')
const { createAssessment, getAssessment, submitAssessment } = require('../controllers/assessmentController')

router.post('/', protect, authorize('recruiter', 'company'), createAssessment)
router.get('/:id', protect, getAssessment)
router.post('/:id/submit', protect, authorize('seeker'), submitAssessment)

module.exports = router
