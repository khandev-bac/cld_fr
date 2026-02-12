export interface User {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  created_at: Date;
  updated_at: Date;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string | null;
  model_used: string;
  created_at: Date;
  updated_at: Date;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  tokens_used: number | null;
  created_at: Date;
}

export interface ApiUsage {
  id: string;
  user_id: string;
  date: Date;
  requests_made: number;
  tokens_used: number;
}
