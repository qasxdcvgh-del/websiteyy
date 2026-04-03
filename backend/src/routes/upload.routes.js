import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { uploadCloudinary } from '../middlewares/upload.js';

const router = express.Router();

router.post('/', protect, uploadCloudinary.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  // Cloudinary returns the URL in req.file.path
  const fileUrl = req.file.path;
  
  res.status(200).json({
    success: true,
    file: {
      url: fileUrl,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size
    }
  });
});

export default router;
