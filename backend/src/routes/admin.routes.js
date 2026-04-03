import express from 'express';
import { getAnalytics, approveTeacher, getAllUsers, getAllCourses, getAllPayments, deleteUser, updateUserRole, deleteCourse } from '../controllers/admin.controller.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('Admin'));

router.get('/analytics', getAnalytics);
router.patch('/teacher/:id/approve', approveTeacher);
router.get('/users', getAllUsers);
router.get('/courses', getAllCourses);
router.get('/payments', getAllPayments);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id', updateUserRole);
router.delete('/courses/:id', deleteCourse);

export default router;
