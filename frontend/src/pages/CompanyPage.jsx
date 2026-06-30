import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapPin, Globe, Users, Star, Building2, Calendar } from 'lucide-react'
import api from '../utils/api'
import { PageLoader } from '../components/common/Loader'
import JobCard from '../components/job/JobCard'
import { useSelector } from 'react-redux'
import toast from 'react-hot-toast'

export default function CompanyPage() {
  const { id } = useParams()
  const { user } = useSelector(s => s.auth)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [review, setReview] = useState({ rating: 5, title: '', body: '', pros: '', cons: '', isAnonymous: false })
  const [showReviewForm, setShowReviewForm] = useState(false)

  useEffect(() => {
    api.get(`/companies/${id}`)
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }, [id])

  const submitReview = async () => {
    if (!review.title || !review.body) return toast.error('Please fill in required fields')
    try {
      await api.post('/reviews', { ...review, company: id })
      toast.success('Review submitted!')
      setShowReviewForm(false)
      const r = await api.get(`/companies/${id}`)
      setData(r.data)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit review') }
  }

  if (loading) return <PageLoader />
  if (!data) return <div className="text-center py-20 text-gray-500">Company not found</div>

  const { company, jobs, reviews } = data

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="card p-8 mb-6">
        <div className="flex items-start gap-5 flex-wrap">
          <img src={company.logo || `https://ui-avatars.com/api/?name=${company.name}&background=6366f1&color=fff&size=80`}
            className="w-20 h-20 rounded-2xl object-cover border border-gray-100 dark:border-gray-800" />
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{company.name}</h1>
              {company.isApproved && <span className="badge-success">✅ Verified</span>}
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
              {company.industry && <span className="flex items-center gap-1"><Building2 size={14} />{company.industry}</span>}
              {company.location && <span className="flex items-center gap-1"><MapPin size={14} />{company.location}</span>}
              {company.size && <span className="flex items-center gap-1"><Users size={14} />{company.size} employees</span>}
              {company.foundedYear && <span className="flex items-center gap-1"><Calendar size={14} />Est. {company.foundedYear}</span>}
              {company.website && (
                <a href={company.website} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary-600 hover:underline">
                  <Globe size={14} />{company.website}
                </a>
              )}
            </div>
            {company.rating > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} size={16} className={s <= Math.round(company.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                  ))}
                </div>
                <span className="font-semibold text-gray-800 dark:text-gray-200">{company.rating}/5</span>
                <span className="text-gray-500 text-sm">({company.reviewCount} reviews)</span>
              </div>
            )}
          </div>
        </div>
        {company.description && (
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed mt-5">{company.description}</p>
        )}
        {company.perks?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {company.perks.map(p => <span key={p} className="badge-success">{p}</span>)}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Jobs & Reviews */}
        <div className="lg:col-span-2 space-y-6">
          {jobs?.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Open Positions ({jobs.length})</h2>
              <div className="space-y-4">
                {jobs.map(job => <JobCard key={job._id} job={job} />)}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Reviews ({reviews?.length || 0})</h2>
              {user?.role === 'seeker' && (
                <button onClick={() => setShowReviewForm(!showReviewForm)} className="btn-outline text-sm">
                  {showReviewForm ? 'Cancel' : '+ Write Review'}
                </button>
              )}
            </div>

            {showReviewForm && (
              <div className="card p-5 mb-4 space-y-4">
                <div>
                  <label className="label">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(s => (
                      <button key={s} onClick={() => setReview(prev => ({ ...prev, rating: s }))}>
                        <Star size={24} className={s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Title *</label>
                  <input className="input" placeholder="Great place to work!"
                    value={review.title} onChange={e => setReview(prev => ({ ...prev, title: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Review *</label>
                  <textarea className="input h-24 resize-none" placeholder="Share your experience..."
                    value={review.body} onChange={e => setReview(prev => ({ ...prev, body: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Pros</label>
                    <input className="input" placeholder="Good work-life balance"
                      value={review.pros} onChange={e => setReview(prev => ({ ...prev, pros: e.target.value }))} />
                  </div>
                  <div>
                    <label className="label">Cons</label>
                    <input className="input" placeholder="Fast-paced environment"
                      value={review.cons} onChange={e => setReview(prev => ({ ...prev, cons: e.target.value }))} />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="anon" checked={review.isAnonymous}
                    onChange={e => setReview(prev => ({ ...prev, isAnonymous: e.target.checked }))} className="w-4 h-4 accent-primary-600" />
                  <label htmlFor="anon" className="text-sm text-gray-600 dark:text-gray-400">Post anonymously</label>
                </div>
                <button onClick={submitReview} className="btn-primary">Submit Review</button>
              </div>
            )}

            <div className="space-y-4">
              {reviews?.map(r => (
                <div key={r._id} className="card p-5">
                  <div className="flex items-center gap-3 mb-3">
                    {!r.isAnonymous && r.reviewer?.avatar
                      ? <img src={r.reviewer.avatar} className="w-8 h-8 rounded-full" />
                      : <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-sm font-bold text-gray-500">{r.isAnonymous ? '?' : r.reviewer?.name?.[0]}</div>}
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{r.isAnonymous ? 'Anonymous' : r.reviewer?.name}</p>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map(s => <Star key={s} size={12} className={s <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />)}
                      </div>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900 dark:text-white mb-1">{r.title}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{r.body}</p>
                  {(r.pros || r.cons) && (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {r.pros && <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded-lg"><span className="font-medium text-green-700 dark:text-green-300">👍 Pros: </span><span className="text-gray-600 dark:text-gray-400">{r.pros}</span></div>}
                      {r.cons && <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded-lg"><span className="font-medium text-red-700 dark:text-red-300">👎 Cons: </span><span className="text-gray-600 dark:text-gray-400">{r.cons}</span></div>}
                    </div>
                  )}
                </div>
              ))}
              {!reviews?.length && <p className="text-gray-400 text-sm text-center py-6">No reviews yet. Be the first to review!</p>}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div>
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Company Info</h3>
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
              {company.industry && <div className="flex justify-between"><span>Industry</span><span className="font-medium text-gray-800 dark:text-gray-200">{company.industry}</span></div>}
              {company.size && <div className="flex justify-between"><span>Size</span><span className="font-medium text-gray-800 dark:text-gray-200">{company.size}</span></div>}
              {company.foundedYear && <div className="flex justify-between"><span>Founded</span><span className="font-medium text-gray-800 dark:text-gray-200">{company.foundedYear}</span></div>}
              {company.location && <div className="flex justify-between"><span>Location</span><span className="font-medium text-gray-800 dark:text-gray-200">{company.location}</span></div>}
              <div className="flex justify-between"><span>Open Jobs</span><span className="font-medium text-primary-600">{jobs?.length || 0}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
