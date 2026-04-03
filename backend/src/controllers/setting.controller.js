import Setting from '../models/Setting.js';
import { catchAsync } from '../middlewares/errorHandler.js';

export const getSettings = catchAsync(async (req, res, next) => {
  let settings = await Setting.findOne();
  if (!settings) {
    settings = await Setting.create({});
  }
  res.status(200).json({ success: true, data: { settings } });
});

export const updateSettings = catchAsync(async (req, res, next) => {
  let settings = await Setting.findOne();
  if (!settings) {
    settings = await Setting.create(req.body);
  } else {
    Object.assign(settings, req.body);
    await settings.save();
  }
  res.status(200).json({ success: true, data: { settings } });
});
