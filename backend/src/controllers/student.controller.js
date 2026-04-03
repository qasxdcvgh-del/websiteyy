import Course from '../models/Course.js';
import Chapter from '../models/Chapter.js';
import Content from '../models/Content.js';
import Payment from '../models/Payment.js';
import Progress from '../models/Progress.js';
import Review from '../models/Review.js';
import LiveSession from '../models/LiveSession.js';
import { catchAsync, AppError } from '../middlewares/errorHandler.js';

export const getAvailableCourses = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const courses = await Course.find({ isPublished: true }).populate('teacherId', 'fullName avatar').skip(skip).limit(limit);
  const total = await Course.countDocuments({ isPublished: true });
  
  res.status(200).json({ success: true, data: { courses, total, page, pages: Math.ceil(total / limit) } });
});

export const getCourseDetails = catchAsync(async (req, res, next) => {
  const courseId = req.params.courseId;
  const course = await Course.findById(courseId).populate('teacherId', 'fullName avatar');
  if (!course) return next(new AppError('Course not found', 404));

  const payment = await Payment.findOne({ studentId: req.user.id, courseId });
  const isApproved = payment && payment.status === 'approved';

  const chapters = await Chapter.find({ courseId }).sort('order').lean();
  
  for (let chapter of chapters) {
    const contents = await Content.find({ chapterId: chapter._id });
    if (isApproved) {
      chapter.contents = contents; 
    } else {
      chapter.contents = contents.map(c => ({ _id: c._id, title: c.title, type: c.type, isLocked: true }));
    }
  }

  res.status(200).json({ 
    success: true, 
    data: { course, chapters, isApproved, paymentStatus: payment ? payment.status : null } 
  });
});

export const submitPayment = catchAsync(async (req, res, next) => {
  const { courseId, transactionNumber, screenshot } = req.body;

  const existingPayment = await Payment.findOne({ studentId: req.user.id, courseId });
  if (existingPayment) {
    if (existingPayment.status === 'approved') return next(new AppError('You already own this course', 400));
    if (existingPayment.status === 'pending') return next(new AppError('Payment request is already pending', 400));
    
    // If rejected, they can try again.
    existingPayment.transactionNumber = transactionNumber;
    existingPayment.screenshot = screenshot;
    existingPayment.status = 'pending';
    await existingPayment.save();
    return res.status(200).json({ success: true, data: { payment: existingPayment } });
  }

  const payment = await Payment.create({
    studentId: req.user.id,
    courseId,
    transactionNumber,
    screenshot
  });

  res.status(201).json({ success: true, data: { payment } });
});

export const updateProgress = catchAsync(async (req, res, next) => {
  const { courseId, contentId } = req.body;

  let progress = await Progress.findOne({ studentId: req.user.id, courseId });
  if (!progress) {
    progress = await Progress.create({ studentId: req.user.id, courseId, completedContentIds: [contentId] });
  } else {
    if (!progress.completedContentIds.includes(contentId)) {
      progress.completedContentIds.push(contentId);
      await progress.save();
    }
  }

  res.status(200).json({ success: true, data: { progress } });
});

export const getCourseLiveSessions = catchAsync(async (req, res, next) => {
  const courseId = req.params.courseId;
  const payment = await Payment.findOne({ studentId: req.user.id, courseId, status: 'approved' });
  if (!payment) return next(new AppError('You must purchase the course to view live sessions', 403));

  const sessions = await LiveSession.find({ courseId }).sort('date');
  res.status(200).json({ success: true, data: { sessions } });
});

export const rateTeacher = catchAsync(async (req, res, next) => {
  const { teacherId, rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) return next(new AppError('Rating must be between 1 and 5', 400));

  const review = await Review.create({ studentId: req.user.id, teacherId, rating, comment });
  res.status(201).json({ success: true, data: { review } });
});
