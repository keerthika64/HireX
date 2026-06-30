const Groq = require('groq-sdk')
const User = require('../models/User')
const Application = require('../models/Application')

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

// @desc AI Resume Screening
const screenResume = async (req, res) => {
  try {
    const { resumeText, jobDescription, skills } = req.body
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{
        role: 'user',
        content: `You are an expert recruiter. Score this resume for the given job.
Job Description: ${jobDescription}
Required Skills: ${skills?.join(', ')}
Resume Text: ${resumeText}
Respond ONLY in JSON: { "score": <0-100>, "feedback": "<2-3 sentence feedback>", "strengths": ["..."], "gaps": ["..."] }`
      }]
    })
    const result = JSON.parse(completion.choices[0].message.content)
    res.json({ success: true, ...result })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

// @desc AI Mock Interview (streaming)
const mockInterview = async (req, res) => {
  try {
    const { role, answer, question, isScoring } = req.body

    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')

    if (!isScoring) {
      const stream = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        stream: true,
        messages: [{
          role: 'user',
          content: `Generate 5 interview questions for a ${role} position. Number them 1-5. Be specific and technical.`
        }]
      })
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || ''
        if (text) res.write(`data: ${text}\n\n`)
      }
    } else {
      const stream = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        stream: true,
        messages: [{
          role: 'user',
          content: `Question: ${question}\nAnswer: ${answer}\nScore this answer out of 10 and give constructive feedback in 3-4 sentences. Start with "Score: X/10 —"`
        }]
      })
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || ''
        if (text) res.write(`data: ${text}\n\n`)
      }
    }
    res.write('data: [DONE]\n\n')
    res.end()
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

// @desc AI Resume Builder
const buildResume = async (req, res) => {
  try {
    const { personalInfo, experience, education, skills, objective } = req.body
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{
        role: 'user',
        content: `Create a professional resume in clean HTML format for:
Name: ${personalInfo.name}
Email: ${personalInfo.email}
Phone: ${personalInfo.phone}
Location: ${personalInfo.location}
Objective: ${objective}
Skills: ${skills.join(', ')}
Experience: ${JSON.stringify(experience)}
Education: ${JSON.stringify(education)}
Use professional formatting with sections. Return only the HTML body content.`
      }]
    })
    const html = completion.choices[0].message.content
    res.json({ success: true, html })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

// @desc AI Profile Strength Suggestions
const profileStrength = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{
        role: 'user',
        content: `Analyse this job seeker profile and give specific improvement tips:
Name: ${user.name}
Skills: ${user.skills.join(', ') || 'none'}
Experience entries: ${user.experience.length}
Education entries: ${user.education.length}
Has resume: ${!!user.resumeUrl}
Has photo: ${!!user.avatar}
Has bio: ${!!user.bio}
Profile score: ${user.profileStrength}/100
Give 3 specific actionable tips as JSON array: [{"tip": "...", "impact": "high|medium|low"}]`
      }]
    })
    const tips = JSON.parse(completion.choices[0].message.content)
    res.json({ success: true, score: user.profileStrength, tips })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

// @desc AI Job Recommendations
const jobRecommendations = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{
        role: 'user',
        content: `Based on these skills: ${user.skills.join(', ')} and ${user.experience.length} years experience, 
suggest 5 job titles this person should apply for. Return as JSON array of strings only.`
      }]
    })
    const recommendations = JSON.parse(completion.choices[0].message.content)
    res.json({ success: true, recommendations })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

module.exports = { screenResume, mockInterview, buildResume, profileStrength, jobRecommendations }