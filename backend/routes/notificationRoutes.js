const express = require('express')
const router = express.Router()
const { protect } = require('../middlewares/authMiddleware')
const { getNotifications, markAllRead } = require('../controllers/controllers')

router.get('/', protect, getNotifications)
router.put('/read-all', protect, markAllRead)

module.exports = router
