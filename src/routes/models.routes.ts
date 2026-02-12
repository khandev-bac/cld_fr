import { Router } from 'express';
import { groqService } from '../services/groqService';
import { successResponse } from '../utils/formatters';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/models', async (req, res) => {
  try {
    const models = await groqService.listModels();
    res.json(successResponse({ models }));
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } });
  }
});

export default router;
