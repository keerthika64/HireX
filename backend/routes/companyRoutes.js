const express = require('express')
const router = express.Router()
const multer = require('multer')
const { protect } = require('../middlewares/authMiddleware')
const { createCompany, getCompany, updateCompany, uploadCompanyLogo } = require('../controllers/controllers')

const upload = multer({ storage: multer.memoryStorage() })

router.post('/', protect, createCompany)
router.get('/:id', getCompany)
router.put('/:id', protect, updateCompany)
router.put('/:id/logo', protect, upload.single('logo'), uploadCompanyLogo)

module.exports = router