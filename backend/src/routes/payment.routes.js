import express from 'express';
import { createPaymentIntent, stripeWebhook } from '../controllers/payment.controller.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/create-intent', protect, authorize('Student'), createPaymentIntent);

// Export webhook route separately usually to handle raw body parsing in server.js
// but for simplicity we place it here and configure express.raw in server.js
router.post('/webhook', express.raw({type: 'application/json'}), stripeWebhook);

export default router;
