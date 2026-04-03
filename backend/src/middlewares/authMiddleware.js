import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, catchAsync } from './errorHandler.js';

export const protect = catchAsync(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('You are not logged in. Please log in to get access.', 401));
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secretkey123');
  
  const currentUser = await User.findById(decoded.id).select('-password');
  if (!currentUser) {
    return next(new AppError('The user belonging to this token does no longer exist.', 401));
  }

  req.user = currentUser;
  next();
});

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (req.user.role !== 'Admin' && !roles.includes(req.user.role)) {
      return next(new AppError(`User role ${req.user.role} is not authorized to access this route`, 403));
    }
    next();
  };
};

export const requireApprovedTeacher = (req, res, next) => {
  if (req.user.role === 'Teacher' && !req.user.isApproved) {
    return next(new AppError('Your account is pending admin approval', 403));
  }
  next();
};
