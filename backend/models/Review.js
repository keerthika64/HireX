const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, required: true },
  body: { type: String, required: true },
  pros: { type: String, default: '' },
  cons: { type: String, default: '' },
  isAnonymous: { type: Boolean, default: false },
}, { timestamps: true })

module.exports = mongoose.model('Review', reviewSchema)
