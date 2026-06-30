const express = require('express')
const router = express.Router()
const { protect } = require('../middlewares/authMiddleware')
const { screenResume, mockInterview, buildResume, profileStrength, jobRecommendations } = require('../controllers/aiController')

router.post('/screen', protect, screenResume)
router.post('/mock-interview', protect, mockInterview)
router.post('/build-resume', protect, buildResume)
router.get('/profile-strength', protect, profileStrength)
router.get('/job-recommendations', protect, jobRecommendations)

module.exports = router
