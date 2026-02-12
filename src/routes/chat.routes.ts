import { Router } from 'express';
import {
  sendMessage,
  streamMessage,
  getConversationHistory,
  createConversation,
  deleteConversation,
  getConversations,
} from '../controllers/chatController';
import { authMiddleware } from '../middleware/auth.middleware';
import { chatRateLimiter } from '../middleware/rateLimiter';

const router = Router();

// All chat routes require authentication
router.use(authMiddleware);

router.post('/message', chatRateLimiter, sendMessage);
router.post('/stream', chatRateLimiter, streamMessage);
router.get('/history/:conversationId', getConversationHistory);
router.post('/conversation', createConversation);
router.get('/conversations', getConversations);
router.delete('/conversation/:id', deleteConversation);

export default router;
