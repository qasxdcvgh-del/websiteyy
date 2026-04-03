import express from 'express';
import { getSettings, updateSettings } from '../controllers/setting.controller.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getSettings);
router.patch('/', protect, authorize('Admin'), updateSettings);

export default router;
