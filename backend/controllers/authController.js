const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const User = require('../models/User')
const { Company } = require('../models/models')
const { sendEmail, emailTemplates } = require('../utils/sendEmail')

const generateTokens = (id) => {
  const accessToken = jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '15m' })
  const refreshToken = jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' })
  return { accessToken, refreshToken }
}

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, company } = req.body

    if (role === 'recruiter' && !company) {
      return res.status(400).json({ message: 'Company name is required for recruiters' })
    }

    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ message: 'Email already registered' })

    let companyDoc = null
    if (role === 'recruiter' && company) {
      companyDoc = await Company.create({
        name: company,
        owner: null,
        recruiters: []
      })
    }

    const user = await User.create({
      name, email, password,
      role: role || 'seeker',
      company: companyDoc ? companyDoc._id : undefined,
      isVerified: true
    })

    if (companyDoc) {
      companyDoc.owner = user._id
      companyDoc.recruiters = [user._id]
      await companyDoc.save()
    }

    const { accessToken, refreshToken } = generateTokens(user._id)
    user.refreshToken = refreshToken
    await user.save()

    res.status(201).json({
      message: 'Registration successful',
      accessToken, refreshToken,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, company: user.company }
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// Verify OTP - kept for backwards compatibility
exports.verifyOTP = async (req, res) => {
  res.json({ message: 'Verification not required' })
}

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.comparePassword(password)))
      return res.status(400).json({ message: 'Invalid credentials' })

    const { accessToken, refreshToken } = generateTokens(user._id)
    user.refreshToken = refreshToken
    await user.save()

    res.json({
      accessToken, refreshToken,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, company: user.company }
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// Refresh Token
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token' })
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET)
    const user = await User.findById(decoded.id)
    if (!user || user.refreshToken !== refreshToken)
      return res.status(401).json({ message: 'Invalid refresh token' })

    const tokens = generateTokens(user._id)
    user.refreshToken = tokens.refreshToken
    await user.save()
    res.json(tokens)
  } catch {
    res.status(401).json({ message: 'Invalid refresh token' })
  }
}

// Forgot Password
exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email })
    if (!user) return res.status(404).json({ message: 'User not found' })

    const token = crypto.randomBytes(32).toString('hex')
    user.resetPasswordToken = token
    user.resetPasswordExpiry = Date.now() + 15 * 60 * 1000
    await user.save()

    const link = `${process.env.CLIENT_URL}/reset-password/${token}`
    await sendEmail({ to: user.email, subject: 'Reset your HireX password', html: emailTemplates.resetPassword(link) })
    res.json({ message: 'Password reset link sent to email' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpiry: { $gt: Date.now() }
    })
    if (!user) return res.status(400).json({ message: 'Invalid or expired token' })

    user.password = password
    user.resetPasswordToken = undefined
    user.resetPasswordExpiry = undefined
    await user.save()
    res.json({ message: 'Password reset successful' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// Logout
exports.logout = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null })
    res.json({ message: 'Logged out successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// Get me
exports.getMe = async (req, res) => {
  res.json(req.user)
}