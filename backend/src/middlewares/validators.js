import { body, validationResult } from 'express-validator';
import { AppError } from './errorHandler.js';

export const validateResult = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg).join(', ');
    return next(new AppError(errorMessages, 400, errors.array()));
  }
  next();
};

// 4 words: Check if splitting by space gives at least 4 names
export const validateRegister = [
  body('fullName')
    .trim()
    .notEmpty().withMessage('Full name is required')
    .custom(value => {
      const parts = value.split(' ').filter(part => part.length > 0);
      if (parts.length < 4) {
        throw new Error('Full name must contain at least 4 words');
      }
      return true;
    }),
  body('phoneNumber')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^01[0125][0-9]{8}$/).withMessage('Valid Egyptian mobile number is required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
  body('role')
    .isIn(['Teacher', 'Student']).withMessage('Role must be Teacher or Student'),
  validateResult
];

export const validateLogin = [
  body('username').notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validateResult
];
