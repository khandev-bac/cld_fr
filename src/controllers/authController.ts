import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest, SignupRequest, LoginRequest } from '../types/request.types';
import { dbService } from '../services/databaseService';
import { tokenService } from '../services/tokenService';
import { successResponse, errorResponse } from '../utils/formatters';
import { signupSchema, loginSchema } from '../utils/validators';
import { logger } from '../utils/logger';

export async function signup(req: AuthRequest, res: Response): Promise<void> {
  try {
    const validated = signupSchema.parse(req.body) as SignupRequest;

    // Check if user already exists
    const existingUser = await dbService.getUserByEmail(validated.email);
    if (existingUser) {
      res.status(409).json(errorResponse('User already exists', 'USER_EXISTS'));
      return;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(validated.password, 10);

    // Create user
    const user = await dbService.createUser(validated.email, passwordHash, validated.name);

    // Generate token
    const token = tokenService.generateToken({
      userId: user.id,
      email: user.email,
    });

    logger.info('User signed up', { userId: user.id, email: user.email });

    res.status(201).json(successResponse({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    }));
  } catch (error: any) {
    logger.error('Signup error', { error: error.message });
    if (error.name === 'ZodError') {
      res.status(400).json(errorResponse(error.errors[0].message, 'VALIDATION_ERROR'));
      return;
    }
    res.status(500).json(errorResponse('Failed to create user', 'SIGNUP_ERROR'));
  }
}

export async function login(req: AuthRequest, res: Response): Promise<void> {
  try {
    const validated = loginSchema.parse(req.body) as LoginRequest;

    // Find user
    const user = await dbService.getUserByEmail(validated.email);
    if (!user) {
      res.status(401).json(errorResponse('Invalid email or password', 'INVALID_CREDENTIALS'));
      return;
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(validated.password, user.password_hash);
    if (!isValidPassword) {
      res.status(401).json(errorResponse('Invalid email or password', 'INVALID_CREDENTIALS'));
      return;
    }

    // Generate token
    const token = tokenService.generateToken({
      userId: user.id,
      email: user.email,
    });

    logger.info('User logged in', { userId: user.id, email: user.email });

    res.json(successResponse({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    }));
  } catch (error: any) {
    logger.error('Login error', { error: error.message });
    if (error.name === 'ZodError') {
      res.status(400).json(errorResponse(error.errors[0].message, 'VALIDATION_ERROR'));
      return;
    }
    res.status(500).json(errorResponse('Failed to login', 'LOGIN_ERROR'));
  }
}

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Not authenticated', 'UNAUTHORIZED'));
      return;
    }

    res.json(successResponse({ user: req.user }));
  } catch (error: any) {
    logger.error('Get me error', { error: error.message });
    res.status(500).json(errorResponse('Failed to get user', 'GET_USER_ERROR'));
  }
}

export async function logout(req: AuthRequest, res: Response): Promise<void> {
  // Since we're using JWT, logout is handled client-side by removing the token
  // But we can add token blacklisting here if needed
  res.json(successResponse({ success: true }));
}
