import express from 'express';
import { getConversations, getMessages, sendMessageREST, markAsRead } from '../controllers/chat.controller.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/conversations', getConversations);
router.get('/conversations/:conversationId/messages', getMessages);
router.post('/messages', sendMessageREST);
router.put('/conversations/:conversationId/read', markAsRead);

export default router;
