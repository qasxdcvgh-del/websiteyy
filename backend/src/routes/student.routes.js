import express from 'express';
import {
  getAvailableCourses,
  getCourseDetails,
  submitPayment,
  updateProgress,
  getCourseLiveSessions,
  rateTeacher
} from '../controllers/student.controller.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('Student'));

router.get('/courses', getAvailableCourses);
router.get('/courses/:courseId', getCourseDetails);
router.post('/payments', submitPayment);
router.post('/progress', updateProgress);
router.get('/courses/:courseId/livesessions', getCourseLiveSessions);
router.post('/rate', rateTeacher);

export default router;
