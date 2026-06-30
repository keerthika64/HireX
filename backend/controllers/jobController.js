const Job = require('../models/Job')
const { Company, Notification } = require('../models/models')
const User = require('../models/User')

const createJob = async (req, res) => {
  try {
    const company = await Company.findOne({ recruiters: req.user._id })
    if (!company) return res.status(400).json({ success: false, message: 'You must belong to a company to post jobs' })
    const job = await Job.create({ ...req.body, recruiter: req.user._id, company: company._id })
    res.status(201).json({ success: true, job })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

const getJobs = async (req, res) => {
  try {
    const { search, location, jobType, salaryMin, salaryMax, skills, category, page = 1, limit = 10, sort = '-createdAt' } = req.query
    const query = { status: 'active' }
    if (search) query.$text = { $search: search }
    if (location) query.location = { $regex: location, $options: 'i' }
    if (jobType) query.jobType = jobType
    if (salaryMin) query['salary.min'] = { $gte: Number(salaryMin) }
    if (salaryMax) query['salary.max'] = { $lte: Number(salaryMax) }
    if (skills) query.skills = { $in: skills.split(',') }
    if (category) query.category = category // ✅ added

    const total = await Job.countDocuments(query)
    const jobs = await Job.find(query)
      .populate('company', 'name logo location industry')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit))

    res.json({ success: true, jobs, total, pages: Math.ceil(total / limit), currentPage: Number(page) })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

const getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('company', 'name logo description location website industry size perks rating reviewCount')
      .populate('recruiter', 'name avatar')
      .populate('assessment', 'title duration totalMarks')
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' })
    job.views += 1
    await job.save()
    res.json({ success: true, job })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

const updateJob = async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, recruiter: req.user._id })
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' })
    Object.assign(job, req.body)
    await job.save()
    res.json({ success: true, job })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, recruiter: req.user._id })
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' })
    res.json({ success: true, message: 'Job deleted' })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

const getRecruiterJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id })
      .populate('company', 'name logo')
      .sort('-createdAt')
    res.json({ success: true, jobs })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

const getRecommendedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    const jobs = await Job.find({ status: 'active', skills: { $in: user.skills } })
      .populate('company', 'name logo location')
      .sort('-createdAt')
      .limit(6)
    res.json({ success: true, jobs })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

const toggleSaveJob = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    const isSaved = user.savedJobs.includes(req.params.id)
    if (isSaved) user.savedJobs.pull(req.params.id)
    else user.savedJobs.push(req.params.id)
    await user.save()
    res.json({ success: true, saved: !isSaved })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

const getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedJobs',
      populate: { path: 'company', select: 'name logo location' }
    })
    res.json({ success: true, jobs: user.savedJobs })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

module.exports = { createJob, getJobs, getJob, updateJob, deleteJob, getRecruiterJobs, getRecommendedJobs, toggleSaveJob, getSavedJobs }