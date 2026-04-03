import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    // Check file mimetype to determine resource type
    let resourceType = 'auto'; // Handles images and videos
    if (file.mimetype === 'application/pdf') {
      resourceType = 'raw'; // PDFs need to be stored as 'raw' or 'image' if we want rasterization, 'raw' is safer for downloads
    }
    
    return {
      folder: 'education_platform',
      resource_type: resourceType,
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'pdf', 'mp3'],
    };
  },
});

export const uploadCloudinary = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});
