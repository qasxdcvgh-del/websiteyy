import Course from '../models/Course.js';
import Chapter from '../models/Chapter.js';
import Content from '../models/Content.js';
import Payment from '../models/Payment.js';
import LiveSession from '../models/LiveSession.js';
import { catchAsync, AppError } from '../middlewares/errorHandler.js';

export const createCourse = catchAsync(async (req, res, next) => {
  const { title, description, price, isPublished } = req.body;
  const course = await Course.create({
    teacherId: req.user.id,
    title, description, price, isPublished
  });
  res.status(201).json({ success: true, data: { course } });
});

export const getTeacherCourses = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const courses = await Course.find({ teacherId: req.user.id }).skip(skip).limit(limit);
  const total = await Course.countDocuments({ teacherId: req.user.id });
  
  res.status(200).json({ success: true, data: { courses, total, page, pages: Math.ceil(total / limit) } });
});

export const createChapter = catchAsync(async (req, res, next) => {
  const { courseId, title, order } = req.body;
  
  const course = await Course.findById(courseId);
  if (!course) return next(new AppError('Course not found', 404));
  if (course.teacherId.toString() !== req.user.id.toString()) {
    return next(new AppError('Forbidden: You do not have permission to modify this course', 403));
  }
  
  const chapter = await Chapter.create({ courseId, title, order });
  res.status(201).json({ success: true, data: { chapter } });
});

export const addContent = catchAsync(async (req, res, next) => {
  const { chapterId, title, type, url } = req.body;
  
  const chapter = await Chapter.findById(chapterId).populate('courseId');
  if (!chapter) return next(new AppError('Chapter not found', 404));
  
  if (chapter.courseId.teacherId.toString() !== req.user.id.toString()) {
    return next(new AppError('Forbidden: You can only add content to your own courses', 403));
  }

  const content = await Content.create({ chapterId, title, type, url });
  res.status(201).json({ success: true, data: { content } });
});

export const verifyPayment = catchAsync(async (req, res, next) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return next(new AppError('Invalid status', 400));
  }

  const payment = await Payment.findById(req.params.id).populate('courseId');
  if (!payment) return next(new AppError('Payment not found', 404));

  if (payment.courseId.teacherId.toString() !== req.user.id.toString()) {
    return next(new AppError('Forbidden', 403));
  }

  payment.status = status;
  await payment.save();
  
  res.status(200).json({ success: true, data: { payment } });
});

export const getTeacherPayments = catchAsync(async (req, res, next) => {
  const courses = await Course.find({ teacherId: req.user.id }).select('_id');
  const courseIds = courses.map(c => c._id);
  
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const payments = await Payment.find({ courseId: { $in: courseIds } })
    .populate('studentId', 'fullName')
    .populate('courseId', 'title price')
    .skip(skip)
    .limit(limit);
    
  const total = await Payment.countDocuments({ courseId: { $in: courseIds } });

  res.status(200).json({ success: true, data: { payments, total, page, pages: Math.ceil(total / limit) } });
});

export const createLiveSession = catchAsync(async (req, res, next) => {
  const { courseId, title, date, link } = req.body;

  const course = await Course.findById(courseId);
  if (!course || course.teacherId.toString() !== req.user.id.toString()) {
    return next(new AppError('Course not found or forbidden', 403));
  }

  const session = await LiveSession.create({ courseId, title, date, link });
  res.status(201).json({ success: true, data: { session } });
});

export const uploadFileRaw = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload an image file', 400));
  }
  res.status(200).json({ success: true, data: { url: req.file.path } });
});
