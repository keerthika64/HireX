const mongoose = require('mongoose')

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeUrl: { type: String, required: true },
  coverLetter: { type: String, default: '' },
  stage: {
    type: String,
    enum: ['applied', 'screened', 'interview', 'offer', 'hired', 'rejected'],
    default: 'applied'
  },
  aiScore: { type: Number, default: 0 },
  aiFeedback: { type: String, default: '' },
  testScore: { type: Number, default: null },
  interviewSlots: [Date],
  confirmedSlot: Date,
  meetLink: { type: String, default: '' },
  notes: { type: String, default: '' },
}, { timestamps: true })

module.exports = mongoose.model('Application', applicationSchema)
