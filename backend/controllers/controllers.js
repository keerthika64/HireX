// ============ CHAT CONTROLLER ============
const { Message, Notification, Company, Review } = require('../models/models')
const Application = require('../models/Application')
const Job = require('../models/Job')
const User = require('../models/User')

const getConversationId = (id1, id2) =>
  [id1.toString(), id2.toString()].sort().join('_')

const getMessages = async (req, res) => {
  const conversationId = getConversationId(req.user._id, req.params.userId)
  const messages = await Message.find({ conversationId })
    .populate('sender', 'name avatar')
    .sort('createdAt')
  await Message.updateMany({ conversationId, receiver: req.user._id }, { isRead: true })
  res.json({ success: true, messages })
}

const sendMessage = async (req, res) => {
  const conversationId = getConversationId(req.user._id, req.params.userId)
  const message = await Message.create({
    conversationId,
    sender: req.user._id,
    receiver: req.params.userId,
    content: req.body.content,
    fileUrl: req.body.fileUrl
  })
  await message.populate('sender', 'name avatar')

  const io = req.app.get('io')
  io.to(req.params.userId).emit('newMessage', message)

  res.status(201).json({ success: true, message })
}

const getConversations = async (req, res) => {
  const messages = await Message.aggregate([
    { $match: { $or: [{ sender: req.user._id }, { receiver: req.user._id }] } },
    { $sort: { createdAt: -1 } },
    { $group: { _id: '$conversationId', lastMessage: { $first: '$$ROOT' } } }
  ])
  res.json({ success: true, conversations: messages })
}

// ============ NOTIFICATION CONTROLLER ============
const getNotifications = async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort('-createdAt').limit(20)
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false })
  res.json({ success: true, notifications, unreadCount })
}

const markAllRead = async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id }, { isRead: true })
  res.json({ success: true })
}

// ============ COMPANY CONTROLLER ============
const createCompany = async (req, res) => {
  const company = await Company.create({ ...req.body, owner: req.user._id, recruiters: [req.user._id] })
  await User.findByIdAndUpdate(req.user._id, { company: company._id, role: 'company' })
  res.status(201).json({ success: true, company })
}

const getCompany = async (req, res) => {
  const company = await Company.findById(req.params.id).populate('owner', 'name email')
  if (!company) return res.status(404).json({ success: false, message: 'Company not found' })
  const jobs = await Job.find({ company: company._id, status: 'active' }).limit(5)
  const reviews = await Review.find({ company: company._id })
    .populate('reviewer', 'name avatar')
    .sort('-createdAt').limit(5)
  res.json({ success: true, company, jobs, reviews })
}

const updateCompany = async (req, res) => {
  const company = await Company.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    req.body, { new: true }
  )
  if (!company) return res.status(404).json({ success: false, message: 'Not found' })
  res.json({ success: true, company })
}

const uploadCompanyLogo = async (req, res) => {
  const company = await Company.findOneAndUpdate(
    { owner: req.user._id },
    { logo: req.file.path, logoPublicId: req.file.filename },
    { new: true }
  )
  res.json({ success: true, company })
}

// ============ REVIEW CONTROLLER ============
const addReview = async (req, res) => {
  const review = await Review.create({ ...req.body, reviewer: req.user._id })
  const stats = await Review.aggregate([
    { $match: { company: review.company } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ])
  await Company.findByIdAndUpdate(review.company, { rating: stats[0].avg.toFixed(1), reviewCount: stats[0].count })
  res.status(201).json({ success: true, review })
}

const getCompanyReviews = async (req, res) => {
  const reviews = await Review.find({ company: req.params.id })
    .populate('reviewer', 'name avatar')
    .sort('-createdAt')
  res.json({ success: true, reviews })
}

// ============ USER CONTROLLER ============
const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).populate('company', 'name logo')
  res.json({ success: true, user })
}

const updateProfile = async (req, res) => {
  const { name, phone, location, bio, skills, experience, education, jobAlertPreferences } = req.body
  const user = await User.findById(req.user._id)
  Object.assign(user, { name, phone, location, bio, skills, experience, education, jobAlertPreferences })
  user.calculateProfileStrength()
  await user.save()
  res.json({ success: true, user })
}

const uploadAvatar = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: req.file.path, avatarPublicId: req.file.filename },
    { new: true }
  )
  res.json({ success: true, avatar: user.avatar })
}

const uploadResume = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { resumeUrl: req.file.path, resumePublicId: req.file.filename },
    { new: true }
  )
  res.json({ success: true, resumeUrl: user.resumeUrl })
}

// ============ ANALYTICS CONTROLLER ============
const getRecruiterAnalytics = async (req, res) => {
  const jobs = await Job.find({ recruiter: req.user._id })
  const jobIds = jobs.map(j => j._id)

  const [totalApplications, stageStats, skillDemand, timeToHire] = await Promise.all([
    Application.countDocuments({ recruiter: req.user._id }),
    Application.aggregate([
      { $match: { recruiter: req.user._id } },
      { $group: { _id: '$stage', count: { $sum: 1 } } }
    ]),
    Job.aggregate([
      { $match: { _id: { $in: jobIds } } },
      { $unwind: '$skills' },
      { $group: { _id: '$skills', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 }
    ]),
    Application.aggregate([
      { $match: { recruiter: req.user._id, stage: 'hired' } },
      { $project: { days: { $divide: [{ $subtract: ['$updatedAt', '$createdAt'] }, 86400000] } } },
      { $group: { _id: null, avgDays: { $avg: '$days' } } }
    ])
  ])

  res.json({
    success: true,
    totalJobs: jobs.length,
    totalApplications,
    stageStats,
    skillDemand,
    avgTimeToHire: timeToHire[0]?.avgDays?.toFixed(1) || 0,
    jobViews: jobs.reduce((sum, j) => sum + j.views, 0)
  })
}

// ============ ADMIN CONTROLLER ============
const getPlatformStats = async (req, res) => {
  const [totalUsers, totalJobs, totalApplications, pendingCompanies] = await Promise.all([
    User.countDocuments(),
    Job.countDocuments(),
    Application.countDocuments(),
    Company.countDocuments({ isApproved: false })
  ])
  res.json({ success: true, totalUsers, totalJobs, totalApplications, pendingCompanies })
}

const approveCompany = async (req, res) => {
  const company = await Company.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true })
    .populate('owner', 'email name')
  if (!company) return res.status(404).json({ success: false, message: 'Company not found' })

  const sendEmail = require('../config/nodemailer')
  await sendEmail({
    to: company.owner.email,
    subject: 'Your company has been approved on HireX!',
    html: `<div style="font-family:sans-serif"><h2 style="color:#4f46e5">Company Approved!</h2><p>Hi ${company.owner.name}, <b>${company.name}</b> has been approved. You can now post jobs!</p></div>`
  })

  res.json({ success: true, company })
}

const getAllUsers = async (req, res) => {
  const users = await User.find().select('-password -refreshToken').sort('-createdAt')
  res.json({ success: true, users })
}

const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) return res.status(404).json({ success: false, message: 'User not found' })
  user.isActive = !user.isActive
  await user.save()
  res.json({ success: true, isActive: user.isActive })
}

module.exports = {
  getMessages, sendMessage, getConversations,
  getNotifications, markAllRead,
  createCompany, getCompany, updateCompany, uploadCompanyLogo,
  addReview, getCompanyReviews,
  getProfile, updateProfile, uploadAvatar, uploadResume,
  getRecruiterAnalytics,
  getPlatformStats, approveCompany, getAllUsers, toggleUserStatus
}
