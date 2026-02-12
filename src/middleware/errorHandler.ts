import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '../utils/formatters';
import { logger } from '../utils/logger';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  logger.error('Error handler', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Zod validation errors
  if (err.name === 'ZodError') {
    res.status(400).json(errorResponse(err.message, 'VALIDATION_ERROR'));
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    res.status(401).json(errorResponse('Invalid or expired token', 'UNAUTHORIZED'));
    return;
  }

  // Database errors
  if (err.message.includes('duplicate key')) {
    res.status(409).json(errorResponse('Resource already exists', 'CONFLICT'));
    return;
  }

  // Default error
  const statusCode = (err as any).statusCode || 500;
  res.status(statusCode).json(errorResponse(
    process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message,
    'INTERNAL_ERROR'
  ));
}
