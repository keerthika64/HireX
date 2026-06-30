const cloudinary = require('cloudinary').v2
const { CloudinaryStorage } = require('multer-storage-cloudinary')

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const resumeStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'hirex/resumes', resource_type: 'raw', allowed_formats: ['pdf'] },
})

const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'hirex/images', allowed_formats: ['jpg', 'jpeg', 'png', 'webp'] },
})

module.exports = { cloudinary, resumeStorage, imageStorage }
