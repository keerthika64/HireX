const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middlewares/authMiddleware')
const { addReview, getCompanyReviews } = require('../controllers/controllers')

router.post('/', protect, authorize('seeker'), addReview)
router.get('/company/:id', getCompanyReviews)

module.exports = router
