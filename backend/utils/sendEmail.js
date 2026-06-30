const transporter = require('../config/nodemailer')

const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from: `"HireX" <${process.env.EMAIL_USER}>`,
    to, subject, html,
  }
  await transporter.sendMail(mailOptions)
}

// Email templates
const emailTemplates = {
  otp: (otp) => `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:12px;background:#f9f9f9;">
      <h2 style="color:#4F46E5;">HireX Email Verification</h2>
      <p>Your OTP code is:</p>
      <div style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#4F46E5;margin:20px 0;">${otp}</div>
      <p style="color:#666;">This OTP expires in 10 minutes. Do not share it with anyone.</p>
    </div>`,

  welcome: (name) => `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:12px;background:#f9f9f9;">
      <h2 style="color:#4F46E5;">Welcome to HireX, ${name}!</h2>
      <p>Your account is verified. Start exploring thousands of opportunities.</p>
      <a href="${process.env.CLIENT_URL}/jobs" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#4F46E5;color:#fff;border-radius:8px;text-decoration:none;">Browse Jobs</a>
    </div>`,

  applicationStatus: (name, jobTitle, stage) => `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:12px;background:#f9f9f9;">
      <h2 style="color:#4F46E5;">Application Update</h2>
      <p>Hi ${name}, your application for <strong>${jobTitle}</strong> has been updated.</p>
      <div style="padding:16px;background:#EEF2FF;border-radius:8px;margin:16px 0;">
        <strong>Status: ${stage.toUpperCase()}</strong>
      </div>
      <a href="${process.env.CLIENT_URL}/seeker/applications" style="display:inline-block;padding:12px 24px;background:#4F46E5;color:#fff;border-radius:8px;text-decoration:none;">View Application</a>
    </div>`,

  interviewScheduled: (name, jobTitle, date, meetLink) => `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:12px;background:#f9f9f9;">
      <h2 style="color:#4F46E5;">Interview Scheduled!</h2>
      <p>Hi ${name}, your interview for <strong>${jobTitle}</strong> is confirmed.</p>
      <div style="padding:16px;background:#EEF2FF;border-radius:8px;margin:16px 0;">
        <p><strong>Date & Time:</strong> ${new Date(date).toLocaleString()}</p>
        <p><strong>Meeting Link:</strong> <a href="${meetLink}">${meetLink}</a></p>
      </div>
    </div>`,

  jobAlert: (name, jobs) => `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:12px;background:#f9f9f9;">
      <h2 style="color:#4F46E5;">New Jobs Matching Your Preferences</h2>
      <p>Hi ${name}, here are today's matching jobs:</p>
      ${jobs.map(j => `<div style="padding:12px;background:#fff;border-radius:8px;margin:8px 0;border:1px solid #e5e7eb;">
        <strong>${j.title}</strong> at ${j.company?.name || 'Company'}<br>
        <span style="color:#666;">${j.location} • ${j.jobType}</span>
      </div>`).join('')}
      <a href="${process.env.CLIENT_URL}/jobs" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#4F46E5;color:#fff;border-radius:8px;text-decoration:none;">View All Jobs</a>
    </div>`,

  resetPassword: (link) => `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:12px;background:#f9f9f9;">
      <h2 style="color:#4F46E5;">Reset Your Password</h2>
      <p>Click the button below to reset your password. This link expires in 15 minutes.</p>
      <a href="${link}" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#4F46E5;color:#fff;border-radius:8px;text-decoration:none;">Reset Password</a>
    </div>`,
}

module.exports = { sendEmail, emailTemplates }
