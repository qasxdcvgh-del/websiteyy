import express from 'express';
import { 
  createCourse, getTeacherCourses, createChapter, addContent, 
  verifyPayment, createLiveSession, getTeacherPayments, uploadFileRaw
} from '../controllers/teacher.controller.js';
import { protect, authorize, requireApprovedTeacher } from '../middlewares/authMiddleware.js';
import { uploadImage } from '../middlewares/upload.js';

const router = express.Router();

router.use(protect);
router.use(authorize('Teacher'));
router.use(requireApprovedTeacher);

router.post('/courses', createCourse);
router.get('/courses', getTeacherCourses);
router.post('/chapters', createChapter);
router.post('/chapters/content', addContent);
router.patch('/payments/:id', verifyPayment);
router.get('/payments', getTeacherPayments);
router.post('/livesessions', createLiveSession);
router.post('/upload', uploadImage.single('file'), uploadFileRaw);

export default router;
