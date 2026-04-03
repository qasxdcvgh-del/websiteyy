import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { catchAsync, AppError } from '../middlewares/errorHandler.js';

const signAccessToken = id => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secretkey123', {
    expiresIn: '15m',
  });
};

const signRefreshToken = id => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET || 'refreshsecret123', {
    expiresIn: '7d',
  });
};

const createSendToken = async (user, statusCode, res) => {
  const token = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // Set HTTP-only cookie
  res.cookie('jwt', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', 
    sameSite: 'strict', // or 'lax' depending on cross-origin needs
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  res.status(statusCode).json({
    success: true,
    data: {
      user: {
        _id: user.id,
        fullName: user.fullName,
        username: user.username,
        role: user.role,
        isApproved: user.isApproved
      },
      token
      // refreshToken is no longer sent in JSON body, only in cookie
    }
  });
};

export const register = catchAsync(async (req, res, next) => {
  const { fullName, username, phoneNumber, password, role, educationalStage } = req.body;

  if (role === 'Student' && !educationalStage) {
    return next(new AppError('Educational stage is required for students', 400));
  }

  const userExists = await User.findOne({ username });
  if (userExists) {
    return next(new AppError('User already exists', 400));
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    fullName,
    username,
    phoneNumber,
    password: hashedPassword,
    role,
    educationalStage: role === 'Student' ? educationalStage : undefined,
  });

  createSendToken(user, 201, res);
});

export const login = catchAsync(async (req, res, next) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return next(new AppError('Incorrect username or password', 401));
  }

  createSendToken(user, 200, res);
});

export const refresh = catchAsync(async (req, res, next) => {
  const refreshToken = req.cookies?.jwt; // get token from cookie
  if (!refreshToken) return next(new AppError('Refresh token missing', 401));

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'refreshsecret123');
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      return next(new AppError('Refresh token is invalid or expired', 401));
    }

    const token = signAccessToken(user._id);
    res.status(200).json({ success: true, data: { token } });
  } catch (error) {
    return next(new AppError('Refresh token is invalid or expired', 401));
  }
});

export const getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('-password');
  res.status(200).json({ success: true, data: { user } });
});

export const logout = catchAsync(async (req, res, next) => {
  res.cookie('jwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  
  if (req.user) {
    const user = await User.findById(req.user.id);
    if(user) {
      user.refreshToken = undefined;
      await user.save({ validateBeforeSave: false });
    }
  }

  res.status(200).json({ success: true, message: 'Logged out successfully' });
});
