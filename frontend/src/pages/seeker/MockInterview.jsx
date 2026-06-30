// MockInterview.jsx
import React, { useState } from 'react'
import { Send, RefreshCw, Search } from 'lucide-react'
import toast from 'react-hot-toast'

const roles = [
  // Tech
  'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
  'Data Analyst', 'Product Manager', 'UI/UX Designer', 'DevOps Engineer', 'Data Scientist',

  // Medical
  'Doctor (MBBS)', 'Pharmacist', 'Medical Lab Technician','Nurse',
  'Radiologist', 'Physiotherapist', 'Dentist', 'Healthcare Administrator',
  'Surgeon', 'Pediatrician', 'Psychiatrist', 'Cardiologist',

  // Engineering
  'Civil Engineer', 'Mechanical Engineer', 'Electrical Engineer', 'Chemical Engineer',

  // Business & Finance
  'Chartered Accountant', 'Financial Analyst', 'HR Manager', 'Marketing Manager',
  'Business Analyst', 'Sales Manager',

  // Law
  'Lawyer', 'Legal Advisor', 'Paralegal',

  // Education
  'Teacher', 'Professor', 'Educational Counselor',
]

export function MockInterview() {
  const [role, setRole] = useState('')
  const [search, setSearch] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [questions, setQuestions] = useState('')
  const [currentQ, setCurrentQ] = useState('')
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [step, setStep] = useState('select')
  const [loading, setLoading] = useState(false)

  const filteredRoles = roles.filter(r =>
    r.toLowerCase().includes(search.toLowerCase())
  )

  const handleSelectRole = (r) => {
    setRole(r)
    setSearch(r)
    setShowSuggestions(false)
  }

  const generateQuestions = async () => {
    if (!role) return toast.error('Please select a role')
    setLoading(true)
    setQuestions('')
    setStep('questions')
    try {
      const res = await fetch('/api/ai/mock-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
        body: JSON.stringify({ role, isScoring: false })
      })
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let text = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter(l => l.startsWith('data: '))
        for (const line of lines) {
          const data = line.replace('data: ', '')
          if (data === '[DONE]') break
          text += data
          setQuestions(text)
        }
      }
    } catch { toast.error('Failed to generate questions') }
    finally { setLoading(false) }
  }

  const scoreAnswer = async () => {
    if (!answer.trim()) return toast.error('Please write your answer')
    setLoading(true)
    setFeedback('')
    setStep('feedback')
    try {
      const res = await fetch('/api/ai/mock-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
        body: JSON.stringify({ role, question: currentQ, answer, isScoring: true })
      })
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let text = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter(l => l.startsWith('data: '))
        for (const line of lines) {
          const data = line.replace('data: ', '')
          if (data === '[DONE]') break
          text += data
          setFeedback(text)
        }
      }
    } catch { toast.error('Failed to score answer') }
    finally { setLoading(false) }
  }

  const parseQuestions = (raw) => {
    return raw
      .split(/(?=\d+\.)/)
      .filter(q => q.trim())
      .map(q => q.replace(/^\d+\.\s*\*\*.*?\*\*:?\s*/, '').replace(/\*\*/g, '').trim())
      .filter(q => q.length > 0 && q.includes('?'))
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Mock Interview</h1>
        <p className="text-gray-500 mt-1">Practice with AI-generated questions and get instant feedback</p>
      </div>

      {step === 'select' && (
        <div className="card p-8 text-center">
          <div className="text-5xl mb-6">🎤</div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Choose Your Role</h2>
          <p className="text-gray-500 mb-6">AI will generate 5 tailored interview questions</p>

          {/* Search Input */}
          <div className="relative mb-6 text-left">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search or type any role (e.g. Cardiologist, DevOps...)"
                className="input pl-9 w-full"
                value={search}
                onChange={e => {
                  setSearch(e.target.value)
                  setRole(e.target.value)
                  setShowSuggestions(true)
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              />
            </div>

            {/* Dropdown Suggestions */}
            {showSuggestions && search && filteredRoles.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg max-h-52 overflow-y-auto">
                {filteredRoles.map(r => (
                  <button
                    key={r}
                    onMouseDown={() => handleSelectRole(r)}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                  >
                    {r}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Popular Roles */}
          <p className="text-xs text-gray-400 mb-3 text-left">Popular roles:</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {['Frontend Developer', 'Doctor (MBBS)', 'UI/UX Designer', 'Data Analyst',
              'Backend Developer', 'Pharmacist', 'HR Manager', 'MERN stack developer'].map(r => (
              <button key={r} onClick={() => handleSelectRole(r)}
                className={`py-2.5 px-3 rounded-xl border-2 text-sm font-medium transition-all ${role === r ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary-300'}`}>
                {r}
              </button>
            ))}
          </div>

          <button onClick={generateQuestions} disabled={!role || loading} className="btn-primary px-8 py-3">
            {loading ? 'Generating...' : 'Start Interview'}
          </button>
        </div>
      )}

      {step === 'questions' && (
        <div className="space-y-5">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="badge-primary">Role: {role}</span>
            </div>
            <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Your Interview Questions:</h2>

            {loading && !questions && (
              <div className="text-gray-400 text-sm p-4">Generating questions...</div>
            )}

            <div className="space-y-3">
              {parseQuestions(questions).map((q, i) => (
                <div
                  key={i}
                  onClick={() => setCurrentQ(q)}
                  className={`flex gap-3 p-4 rounded-xl border cursor-pointer transition-all ${currentQ === q ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-primary-300'}`}
                >
                  <span className="text-primary-600 font-bold text-sm min-w-[24px]">{i + 1}.</span>
                  <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{q}</p>
                </div>
              ))}
            </div>
          </div>

          {questions && (
            <div className="card p-6">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Practice a Question</h2>
              {currentQ ? (
                <div className="mb-4 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-200 dark:border-primary-700">
                  <p className="text-primary-700 dark:text-primary-300 text-sm font-medium">{currentQ}</p>
                </div>
              ) : (
                <p className="text-gray-400 text-sm mb-4">👆 Click a question above to select it</p>
              )}
              <label className="label">Your Answer:</label>
              <textarea
                className="input h-36 resize-none mb-4"
                placeholder="Type your answer here..."
                value={answer}
                onChange={e => setAnswer(e.target.value)}
              />
              <div className="flex gap-3">
                <button onClick={() => { setStep('select'); setQuestions(''); setAnswer(''); setCurrentQ(''); setSearch(''); setRole('') }} className="btn-secondary flex items-center gap-2">
                  <RefreshCw size={14} /> Restart
                </button>
                <button onClick={scoreAnswer} disabled={!currentQ || !answer || loading} className="btn-primary flex items-center gap-2">
                  <Send size={14} /> Get AI Feedback
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {step === 'feedback' && (
        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Question</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm bg-gray-50 dark:bg-gray-800 rounded-xl p-4">{currentQ}</p>
          </div>
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Your Answer</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm bg-gray-50 dark:bg-gray-800 rounded-xl p-4">{answer}</p>
          </div>
          <div className="card p-6 border-primary-200 dark:border-primary-800">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">🤖</span>
              <h2 className="font-semibold text-gray-900 dark:text-white">AI Feedback</h2>
            </div>
            <div className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap text-sm">
              {feedback || <span className="text-gray-400">Analyzing your answer...</span>}
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => { setStep('questions'); setFeedback(''); setAnswer('') }} className="btn-secondary">Try Another Question</button>
            <button onClick={() => { setStep('select'); setQuestions(''); setAnswer(''); setFeedback(''); setRole(''); setCurrentQ(''); setSearch('') }} className="btn-primary">New Role</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default MockInterview