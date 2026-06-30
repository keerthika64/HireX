const mongoose = require('mongoose')

const companySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String },
  logo: { type: String, default: '' },
  logoPublicId: { type: String },
  website: { type: String },
  industry: { type: String },
  size: { type: String, enum: ['1-10', '11-50', '51-200', '201-500', '500+'] },
  location: { type: String },
  foundedYear: { type: Number },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  recruiters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isApproved: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  perks: [{ type: String }],
  photos: [{ type: String }],
  socialLinks: {
    linkedin: String,
    twitter: String,
    instagram: String
  }
}, { timestamps: true })

const messageSchema = new mongoose.Schema({
  conversationId: { type: String, required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String },
  fileUrl: { type: String },
  fileType: { type: String },
  isRead: { type: Boolean, default: false }
}, { timestamps: true })

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['application', 'stage_change', 'interview', 'message', 'job_alert', 'company_approved', 'review']
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  link: { type: String },
  isRead: { type: Boolean, default: false }
}, { timestamps: true })

const assessmentSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: { type: String, required: true },
  duration: { type: Number, required: true },
  questions: [{
    question: { type: String, required: true },
    options: [{ type: String }],
    correct: { type: Number, required: true },
    marks: { type: Number, default: 1 }
  }],
  totalMarks: { type: Number },
  passingScore: { type: Number }
}, { timestamps: true })

const reviewSchema = new mongoose.Schema({
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, required: true },
  body: { type: String, required: true },
  pros: { type: String },
  cons: { type: String },
  isAnonymous: { type: Boolean, default: false }
}, { timestamps: true })

reviewSchema.index({ company: 1, reviewer: 1 }, { unique: true })

module.exports = {
  Company: mongoose.model('Company', companySchema),
  Message: mongoose.model('Message', messageSchema),
  Notification: mongoose.model('Notification', notificationSchema),
  Assessment: mongoose.model('Assessment', assessmentSchema),
  Review: mongoose.model('Review', reviewSchema)
}
