const mongoose = require('mongoose')

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, default: 'Technology' }, // ✅ added
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skills: [String],
  location: { type: String, required: true },
  jobType: { type: String, enum: ['full-time', 'part-time', 'remote', 'contract', 'internship'], default: 'full-time' },
  salary: { min: Number, max: Number, currency: { type: String, default: 'INR' } },
  experience: { min: { type: Number, default: 0 }, max: { type: Number, default: 5 } },
  status: { type: String, enum: ['active', 'closed', 'draft'], default: 'active' },
  deadline: Date,
  isUrgent: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  applicantsCount: { type: Number, default: 0 },
  assessment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment' },
}, { timestamps: true })

jobSchema.index({ title: 'text', description: 'text', skills: 'text', location: 'text' })

module.exports = mongoose.model('Job', jobSchema)