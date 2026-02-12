import { Request } from 'express';

export interface AuthRequest extends Request {
  userId?: string;
  user?: {
    id: string;
    email: string;
    name: string;
  };
}

export interface ChatMessageRequest {
  message: string;
  conversationId?: string;
  model?: string;
  temperature?: number;
}

export interface CreateConversationRequest {
  title?: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
