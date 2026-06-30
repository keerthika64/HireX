// utils/jobAlerts.js
const User = require('../models/User')
const Job = require('../models/Job')
const sendEmail = require('../config/nodemailer')

const sendJobAlerts = async () => {
  try {
    const users = await User.find({ role: 'seeker', 'jobAlertPreferences.enabled': true })
    for (const user of users) {
      const { roles, locations, salaryMin, jobType } = user.jobAlertPreferences
      const query = { status: 'active', createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
      if (roles?.length) query.title = { $in: roles.map(r => new RegExp(r, 'i')) }
      if (locations?.length) query.location = { $in: locations.map(l => new RegExp(l, 'i')) }
      if (jobType) query.jobType = jobType
      if (salaryMin) query['salary.min'] = { $gte: salaryMin }

      const jobs = await Job.find(query).populate('company', 'name').limit(5)
      if (!jobs.length) continue

      const jobsList = jobs.map(j => `<li><b>${j.title}</b> at ${j.company?.name} — ${j.location}</li>`).join('')
      await sendEmail({
        to: user.email,
        subject: `${jobs.length} new jobs match your preferences on HireX`,
        html: `<div style="font-family:sans-serif"><h2 style="color:#4f46e5">Daily Job Alerts</h2><p>Hi ${user.name}, here are today's matching jobs:</p><ul>${jobsList}</ul><p><a href="${process.env.CLIENT_URL}/jobs">View all jobs →</a></p></div>`
      })
    }
  } catch (err) {
    console.error('Job alerts cron error:', err.message)
  }
}

module.exports = { sendJobAlerts }
