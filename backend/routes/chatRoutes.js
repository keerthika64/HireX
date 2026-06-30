const express = require('express')
const router = express.Router()
const { protect } = require('../middlewares/authMiddleware')
const { getMessages, sendMessage, getConversations } = require('../controllers/controllers')

router.get('/conversations', protect, getConversations)
router.get('/:userId', protect, getMessages)
router.post('/:userId', protect, sendMessage)

module.exports = router
