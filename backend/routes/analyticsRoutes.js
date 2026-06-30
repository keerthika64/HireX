const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middlewares/authMiddleware')
const { getRecruiterAnalytics } = require('../controllers/controllers')

router.get('/recruiter', protect, authorize('recruiter', 'company'), getRecruiterAnalytics)

module.exports = router
