const Application = require('../models/Application')
const Job = require('../models/Job')
const User = require('../models/User')
const { Notification } = require('../models/models')
const sendEmail = require('../config/nodemailer')
const { screenResumeWithAI } = require('../utils/aiHelper')

// @desc Apply for job
const applyJob = async (req, res) => {
  const { jobId, coverLetter, resumeUrl, testScore } = req.body
  const job = await Job.findById(jobId).populate('company', 'name')
  if (!job) return res.status(404).json({ success: false, message: 'Job not found' })

  const exists = await Application.findOne({ job: jobId, applicant: req.user._id })
  if (exists) return res.status(400).json({ success: false, message: 'Already applied' })

  const user = await User.findById(req.user._id)
  const finalResume = resumeUrl || user.resumeUrl
  if (!finalResume) return res.status(400).json({ success: false, message: 'Please upload a resume first' })

  const application = await Application.create({
    job: jobId,
    applicant: req.user._id,
    recruiter: job.recruiter,
    company: job.company._id,
    resumeUrl: finalResume,
    coverLetter,
    testScore: testScore || undefined
  })

  job.applicantsCount += 1
  await job.save()

  // AI screening in background
  screenResumeWithAI(application._id, job.description, job.skills, finalResume)

  // Notify recruiter
  const io = req.app.get('io')
  const notif = await Notification.create({
    recipient: job.recruiter,
    type: 'application',
    title: 'New application received',
    message: `${user.name} applied for ${job.title}`,
    link: `/recruiter/pipeline/${jobId}`
  })
  io.to(job.recruiter.toString()).emit('notification', notif)

  await sendEmail({
    to: user.email,
    subject: `Application submitted — ${job.title}`,
    html: `<div style="font-family:sans-serif"><h2 style="color:#4f46e5">Application Submitted!</h2><p>Hi ${user.name}, you have successfully applied for <b>${job.title}</b> at <b>${job.company.name}</b>. We will keep you updated!</p></div>`
  })

  res.status(201).json({ success: true, application })
}

// @desc Get seeker applications
const getSeekerApplications = async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .populate('job', 'title location jobType salary')
    .populate('company', 'name logo')
    .sort('-createdAt')
  res.json({ success: true, applications })
}

// @desc Get recruiter pipeline for a job (kanban)
const getJobPipeline = async (req, res) => {
  const applications = await Application.find({ job: req.params.jobId, recruiter: req.user._id })
    .populate('applicant', 'name email avatar skills experience resumeUrl profileStrength')
    .sort('-aiScore')

  const pipeline = {
    applied: applications.filter(a => a.stage === 'applied'),
    screened: applications.filter(a => a.stage === 'screened'),
    interview: applications.filter(a => a.stage === 'interview'),
    offer: applications.filter(a => a.stage === 'offer'),
    hired: applications.filter(a => a.stage === 'hired'),
    rejected: applications.filter(a => a.stage === 'rejected')
  }
  res.json({ success: true, pipeline })
}

// @desc Update application stage (kanban drag)
const updateStage = async (req, res) => {
  const { stage } = req.body
  const application = await Application.findOne({ _id: req.params.id, recruiter: req.user._id })
    .populate('applicant', 'name email')
    .populate('job', 'title')
    .populate('company', 'name')

  if (!application) return res.status(404).json({ success: false, message: 'Application not found' })

  application.stage = stage
  await application.save()

  const io = req.app.get('io')
  const stageMessages = {
    screened: 'Your application has been shortlisted!',
    interview: 'You have been selected for an interview!',
    offer: 'Congratulations! You have received an offer!',
    hired: 'Congratulations! You have been hired!',
    rejected: 'Thank you for applying. Unfortunately your application was not selected.'
  }

  if (stageMessages[stage]) {
    const notif = await Notification.create({
      recipient: application.applicant._id,
      type: 'stage_change',
      title: `Application ${stage}`,
      message: `Your application for ${application.job.title} at ${application.company.name}: ${stageMessages[stage]}`,
      link: '/seeker/applications'
    })
    io.to(application.applicant._id.toString()).emit('notification', notif)

    await sendEmail({
      to: application.applicant.email,
      subject: `Application update — ${application.job.title}`,
      html: `<div style="font-family:sans-serif"><h2 style="color:#4f46e5">Application Update</h2><p>Hi ${application.applicant.name},</p><p>${stageMessages[stage]}</p><p><b>Job:</b> ${application.job.title} at ${application.company.name}</p></div>`
    })
  }

  res.json({ success: true, application })
}

// @desc Schedule interview slots
const scheduleInterview = async (req, res) => {
  const { slots } = req.body
  const application = await Application.findOne({ _id: req.params.id, recruiter: req.user._id })
    .populate('applicant', 'name email')
    .populate('job', 'title')

  if (!application) return res.status(404).json({ success: false, message: 'Application not found' })

  application.interviewSlots = slots
  application.stage = 'interview'
  await application.save()

  const io = req.app.get('io')
  const notif = await Notification.create({
    recipient: application.applicant._id,
    type: 'interview',
    title: 'Interview slots sent',
    message: `Please confirm your interview slot for ${application.job.title}`,
    link: `/seeker/applications/${application._id}`
  })
  io.to(application.applicant._id.toString()).emit('notification', notif)

  await sendEmail({
    to: application.applicant.email,
    subject: `Interview scheduled — ${application.job.title}`,
    html: `<div style="font-family:sans-serif"><h2 style="color:#4f46e5">Interview Invitation</h2><p>Hi ${application.applicant.name}, you have been invited for an interview. Please confirm your preferred slot in your HireX dashboard.</p></div>`
  })

  res.json({ success: true, application })
}

// @desc Confirm interview slot (candidate)
const confirmInterview = async (req, res) => {
  const { slotIndex } = req.body
  const application = await Application.findOne({ _id: req.params.id, applicant: req.user._id })
    .populate('recruiter', 'name email')
    .populate('job', 'title')

  if (!application) return res.status(404).json({ success: false, message: 'Application not found' })

  const slot = application.interviewSlots[slotIndex]
  if (!slot) return res.status(400).json({ success: false, message: 'Invalid slot' })

  application.interviewSlots[slotIndex].confirmed = true
  application.confirmedInterviewDate = slot.date
  application.meetingLink = `https://meet.google.com/${Math.random().toString(36).substr(2, 10)}`
  await application.save()

  const user = await User.findById(req.user._id)
  await sendEmail({
    to: [user.email, application.recruiter.email],
    subject: `Interview confirmed — ${application.job.title}`,
    html: `<div style="font-family:sans-serif"><h2 style="color:#4f46e5">Interview Confirmed</h2><p><b>Date:</b> ${new Date(slot.date).toDateString()}</p><p><b>Time:</b> ${slot.time}</p><p><b>Meeting Link:</b> <a href="${application.meetingLink}">${application.meetingLink}</a></p></div>`
  })

  res.json({ success: true, application })
}

module.exports = { applyJob, getSeekerApplications, getJobPipeline, updateStage, scheduleInterview, confirmInterview }
