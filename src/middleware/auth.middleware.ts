import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/request.types';
import { tokenService } from '../services/tokenService';
import { dbService } from '../services/databaseService';
import { errorResponse } from '../utils/formatters';

export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json(errorResponse('No token provided', 'UNAUTHORIZED'));
      return;
    }

    const token = authHeader.substring(7);
    const payload = tokenService.verifyToken(token);

    const user = await dbService.getUserById(payload.userId);
    if (!user) {
      res.status(401).json(errorResponse('User not found', 'UNAUTHORIZED'));
      return;
    }

    req.userId = payload.userId;
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
    };

    next();
  } catch (error: any) {
    res.status(401).json(errorResponse('Invalid or expired token', 'UNAUTHORIZED'));
  }
}
