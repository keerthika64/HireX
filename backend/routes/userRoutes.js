const express = require('express')
const router = express.Router()
const multer = require('multer')
const { protect } = require('../middlewares/authMiddleware')
const { getProfile, updateProfile, uploadAvatar, uploadResume } = require('../controllers/controllers')

const upload = multer({ storage: multer.memoryStorage() })

router.get('/profile', protect, getProfile)
router.put('/profile', protect, updateProfile)
router.put('/avatar', protect, upload.single('avatar'), uploadAvatar)
router.put('/resume', protect, upload.single('resume'), uploadResume)

module.exports = router