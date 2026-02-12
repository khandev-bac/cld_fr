import { Router, Request, Response } from 'express';
import { successResponse } from '../utils/formatters';

const router = Router();

router.get('/health', (req: Request, res: Response) => {
  res.json(successResponse({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  }));
});

export default router;
