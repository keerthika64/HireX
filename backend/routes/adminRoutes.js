const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middlewares/authMiddleware')
const { getPlatformStats, approveCompany, getAllUsers, toggleUserStatus } = require('../controllers/controllers')

router.get('/stats', protect, authorize('admin'), getPlatformStats)
router.put('/companies/:id/approve', protect, authorize('admin'), approveCompany)
router.get('/users', protect, authorize('admin'), getAllUsers)
router.put('/users/:id/toggle', protect, authorize('admin'), toggleUserStatus)

module.exports = router
