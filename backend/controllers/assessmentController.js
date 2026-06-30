const { Assessment } = require('../models/models')
const Application = require('../models/Application')

const createAssessment = async (req, res) => {
  const total = req.body.questions.reduce((sum, q) => sum + (q.marks || 1), 0)
  const assessment = await Assessment.create({ ...req.body, recruiter: req.user._id, totalMarks: total })
  res.status(201).json({ success: true, assessment })
}

const getAssessment = async (req, res) => {
  const assessment = await Assessment.findById(req.params.id).select('-questions.correct')
  if (!assessment) return res.status(404).json({ success: false, message: 'Assessment not found' })
  res.json({ success: true, assessment })
}

const submitAssessment = async (req, res) => {
  const { answers, jobId } = req.body
  const assessment = await Assessment.findById(req.params.id)
  if (!assessment) return res.status(404).json({ success: false, message: 'Assessment not found' })

  let score = 0
  assessment.questions.forEach((q, i) => {
    if (answers[i] === q.correct) score += (q.marks || 1)
  })

  const percentage = Math.round((score / assessment.totalMarks) * 100)
  res.json({ success: true, score, totalMarks: assessment.totalMarks, percentage, passed: percentage >= assessment.passingScore })
}

module.exports = { createAssessment, getAssessment, submitAssessment }
