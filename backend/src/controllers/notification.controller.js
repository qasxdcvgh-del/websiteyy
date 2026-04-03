import Notification from '../models/Notification.js';
import { catchAsync } from '../middlewares/errorHandler.js';

export const getNotifications = catchAsync(async (req, res, next) => {
  const notifications = await Notification.find({ userId: req.user.id }).sort('-createdAt');
  res.status(200).json({ success: true, data: { notifications } });
});

export const markAsRead = catchAsync(async (req, res, next) => {
  await Notification.updateMany({ userId: req.user.id, isRead: false }, { isRead: true });
  res.status(200).json({ success: true, message: 'Notifications marked as read' });
});
