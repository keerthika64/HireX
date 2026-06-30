const Application = require('../models/Application')
const User = require('../models/User')
const sendEmail = require('../config/nodemailer')

const sendInterviewReminders = async () => {
  try {
    const oneHourFromNow = new Date(Date.now() + 60 * 60 * 1000)
    const thirtyMinAgo = new Date(Date.now() + 30 * 60 * 1000)

    const applications = await Application.find({
      confirmedInterviewDate: { $gte: thirtyMinAgo, $lte: oneHourFromNow },
      reminderSent: false,
      stage: 'interview'
    })
      .populate('applicant', 'name email')
      .populate('recruiter', 'name email')
      .populate('job', 'title')

    for (const app of applications) {
      await sendEmail({
        to: app.applicant.email,
        subject: `Interview reminder — ${app.job.title} in 1 hour`,
        html: `<div style="font-family:sans-serif"><h2 style="color:#4f46e5">Interview in 1 hour!</h2><p>Hi ${app.applicant.name}, your interview for <b>${app.job.title}</b> starts in about 1 hour.</p><p><a href="${app.meetingLink}" style="background:#4f46e5;color:white;padding:10px 20px;border-radius:6px;text-decoration:none">Join Meeting</a></p></div>`
      })
      app.reminderSent = true
      await app.save()
    }
  } catch (err) {
    console.error('Interview reminder cron error:', err.message)
  }
}

module.exports = { sendInterviewReminders }
