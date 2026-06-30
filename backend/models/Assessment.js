const mongoose = require('mongoose')

const assessmentSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  title: { type: String, required: true },
  duration: { type: Number, required: true }, // minutes
  questions: [{
    question: String,
    options: [String],
    correct: Number,
    marks: { type: Number, default: 1 }
  }],
  totalMarks: Number,
  passingScore: Number,
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })

module.exports = mongoose.model('Assessment', assessmentSchema)
