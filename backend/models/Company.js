const mongoose = require('mongoose')

const companySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  logo: { type: String, default: '' },
  website: { type: String, default: '' },
  industry: { type: String, default: '' },
  size: { type: String, enum: ['1-10', '11-50', '51-200', '201-500', '500+'], default: '1-10' },
  location: { type: String, default: '' },
  recruiters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isApproved: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  perks: [String],
  photos: [String],
  socialLinks: { linkedin: String, twitter: String, github: String },
}, { timestamps: true })

module.exports = mongoose.model('Company', companySchema)
