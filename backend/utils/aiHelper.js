// utils/aiHelper.js — background AI resume screening
const Groq = require('groq-sdk')
const Application = require('../models/Application')
const Job = require('../models/Job')

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const screenResumeWithAI = async (applicationId, jobDescription, skills, resumeUrl) => {
  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{
        role: 'user',
        content: `Score this candidate for the job. Job: ${jobDescription}. Skills needed: ${skills?.join(', ')}. Resume URL: ${resumeUrl}.
Respond ONLY as JSON: { "score": <0-100>, "feedback": "<feedback>" }`
      }]
    })
    const result = JSON.parse(completion.choices[0].message.content)
    await Application.findByIdAndUpdate(applicationId, { aiScore: result.score, aiFeedback: result.feedback })
  } catch (err) {
    console.error('AI screening error:', err.message)
  }
}

module.exports = { screenResumeWithAI }