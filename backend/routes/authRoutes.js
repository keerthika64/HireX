// ============ authRoutes.js ============
const express = require('express')
const router = express.Router()
const { register, verifyOTP, login, refreshToken, logout, forgotPassword, resetPassword } = require('../controllers/authController')

router.post('/register', register)
router.post('/verify-otp', verifyOTP)
router.post('/login', login)
router.post('/refresh', refreshToken)
router.post('/logout', logout)
router.post('/forgot-password', forgotPassword)
router.put('/reset-password/:token', resetPassword)

module.exports = router
