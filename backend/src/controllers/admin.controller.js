import User from '../models/User.js';
import Course from '../models/Course.js';
import Payment from '../models/Payment.js';
import { catchAsync, AppError } from '../middlewares/errorHandler.js';

export const getAnalytics = catchAsync(async (req, res, next) => {
  const totalStudents = await User.countDocuments({ role: 'Student' });
  const totalTeachers = await User.countDocuments({ role: 'Teacher' });
  const totalCourses = await Course.countDocuments();
  
  const approvedPayments = await Payment.find({ status: 'approved' }).populate('courseId');
  const totalRevenue = approvedPayments.reduce((acc, curr) => acc + (curr.courseId?.price || 0), 0);

  res.status(200).json({
    success: true,
    data: { totalStudents, totalTeachers, totalCourses, totalRevenue }
  });
});

export const approveTeacher = catchAsync(async (req, res, next) => {
  const teacher = await User.findById(req.params.id);
  if (!teacher || teacher.role !== 'Teacher') {
    return next(new AppError('Teacher not found', 404));
  }
  teacher.isApproved = true;
  await teacher.save();
  res.status(200).json({ success: true, message: 'Teacher approved successfully' });
});

export const getAllUsers = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const users = await User.find().select('-password').skip(skip).limit(limit);
  const total = await User.countDocuments();
  res.status(200).json({ success: true, results: users.length, data: { users, total, page, pages: Math.ceil(total / limit) } });
});

export const getAllCourses = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const courses = await Course.find().populate('teacherId', 'fullName').skip(skip).limit(limit);
  const total = await Course.countDocuments();
  res.status(200).json({ success: true, results: courses.length, data: { courses, total, page, pages: Math.ceil(total / limit) } });
});

export const getAllPayments = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const payments = await Payment.find().populate('studentId', 'fullName').populate('courseId', 'title price').skip(skip).limit(limit);
  const total = await Payment.countDocuments();
  res.status(200).json({ success: true, results: payments.length, data: { payments, total, page, pages: Math.ceil(total / limit) } });
});

export const deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === 'Admin') return next(new AppError('Cannot delete this user / Owner is protected', 400));
  await user.deleteOne();
  res.status(200).json({ success: true, message: 'User deleted' });
});

export const updateUserRole = catchAsync(async (req, res, next) => {
  const { role, isApproved } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found', 404));
  if (role) user.role = role;
  if (isApproved !== undefined) user.isApproved = isApproved;
  await user.save();
  res.status(200).json({ success: true, data: { user } });
});

export const deleteCourse = catchAsync(async (req, res, next) => {
  const course = await Course.findById(req.params.id);
  if (!course) return next(new AppError('Course not found', 404));
  await course.deleteOne();
  res.status(200).json({ success: true, message: 'Course deleted' });
});
