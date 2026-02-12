import { eq, and, desc, asc } from 'drizzle-orm';
import { db } from '../db';
import { users, conversations, messages, apiUsage } from '../db/schema';
import { User, Conversation, Message } from '../types/database.types';
import { logger } from '../utils/logger';

class DatabaseService {
  // User operations
  async createUser(email: string, passwordHash: string, name: string): Promise<User> {
    try {
      const [newUser] = await db
        .insert(users)
        .values({
          email,
          passwordHash,
          name,
        })
        .returning();

      return {
        id: newUser.id,
        email: newUser.email,
        password_hash: newUser.passwordHash,
        name: newUser.name,
        created_at: newUser.createdAt,
        updated_at: newUser.updatedAt,
      };
    } catch (error: any) {
      logger.error('Create user error', { error: error.message });
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (!user) return null;

      return {
        id: user.id,
        email: user.email,
        password_hash: user.passwordHash,
        name: user.name,
        created_at: user.createdAt,
        updated_at: user.updatedAt,
      };
    } catch (error: any) {
      logger.error('Get user by email error', { error: error.message });
      throw error;
    }
  }

  async getUserById(id: string): Promise<User | null> {
    try {
      const [user] = await db
        .select({
          id: users.id,
          email: users.email,
          name: users.name,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        })
        .from(users)
        .where(eq(users.id, id))
        .limit(1);

      if (!user) return null;

      return {
        id: user.id,
        email: user.email,
        password_hash: '', // Don't return password hash
        name: user.name,
        created_at: user.createdAt,
        updated_at: user.updatedAt,
      };
    } catch (error: any) {
      logger.error('Get user by id error', { error: error.message });
      throw error;
    }
  }

  // Conversation operations
  async createConversation(
    userId: string,
    title: string | null,
    modelUsed: string
  ): Promise<Conversation> {
    try {
      const [conversation] = await db
        .insert(conversations)
        .values({
          userId,
          title,
          modelUsed,
        })
        .returning();

      return {
        id: conversation.id,
        user_id: conversation.userId,
        title: conversation.title,
        model_used: conversation.modelUsed,
        created_at: conversation.createdAt,
        updated_at: conversation.updatedAt,
      };
    } catch (error: any) {
      logger.error('Create conversation error', { error: error.message });
      throw error;
    }
  }

  async getConversationById(id: string, userId: string): Promise<Conversation | null> {
    try {
      const [conversation] = await db
        .select()
        .from(conversations)
        .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
        .limit(1);

      if (!conversation) return null;

      return {
        id: conversation.id,
        user_id: conversation.userId,
        title: conversation.title,
        model_used: conversation.modelUsed,
        created_at: conversation.createdAt,
        updated_at: conversation.updatedAt,
      };
    } catch (error: any) {
      logger.error('Get conversation by id error', { error: error.message });
      throw error;
    }
  }

  async getConversationsByUserId(userId: string): Promise<Conversation[]> {
    try {
      const result = await db
        .select()
        .from(conversations)
        .where(eq(conversations.userId, userId))
        .orderBy(desc(conversations.updatedAt));

      return result.map((conv) => ({
        id: conv.id,
        user_id: conv.userId,
        title: conv.title,
        model_used: conv.modelUsed,
        created_at: conv.createdAt,
        updated_at: conv.updatedAt,
      }));
    } catch (error: any) {
      logger.error('Get conversations by user id error', { error: error.message });
      throw error;
    }
  }

  async updateConversation(
    id: string,
    userId: string,
    updates: { title?: string }
  ): Promise<Conversation> {
    try {
      const updateData: Partial<typeof conversations.$inferInsert> = {
        updatedAt: new Date(),
      };

      if (updates.title !== undefined) {
        updateData.title = updates.title;
      }

      const [updated] = await db
        .update(conversations)
        .set(updateData)
        .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
        .returning();

      if (!updated) {
        throw new Error('Conversation not found');
      }

      return {
        id: updated.id,
        user_id: updated.userId,
        title: updated.title,
        model_used: updated.modelUsed,
        created_at: updated.createdAt,
        updated_at: updated.updatedAt,
      };
    } catch (error: any) {
      logger.error('Update conversation error', { error: error.message });
      throw error;
    }
  }

  async deleteConversation(id: string, userId: string): Promise<boolean> {
    try {
      const result = await db
        .delete(conversations)
        .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
        .returning();

      return result.length > 0;
    } catch (error: any) {
      logger.error('Delete conversation error', { error: error.message });
      throw error;
    }
  }

  // Message operations
  async createMessage(
    conversationId: string,
    role: 'user' | 'assistant',
    content: string,
    tokensUsed: number | null = null
  ): Promise<Message> {
    try {
      const [message] = await db
        .insert(messages)
        .values({
          conversationId,
          role,
          content,
          tokensUsed,
        })
        .returning();

      return {
        id: message.id,
        conversation_id: message.conversationId,
        role: message.role,
        content: message.content,
        tokens_used: message.tokensUsed,
        created_at: message.createdAt,
      };
    } catch (error: any) {
      logger.error('Create message error', { error: error.message });
      throw error;
    }
  }

  async getMessagesByConversationId(conversationId: string, userId: string): Promise<Message[]> {
    try {
      const result = await db
        .select({
          id: messages.id,
          conversationId: messages.conversationId,
          role: messages.role,
          content: messages.content,
          tokensUsed: messages.tokensUsed,
          createdAt: messages.createdAt,
        })
        .from(messages)
        .innerJoin(conversations, eq(messages.conversationId, conversations.id))
        .where(and(eq(messages.conversationId, conversationId), eq(conversations.userId, userId)))
        .orderBy(asc(messages.createdAt));

      return result.map((msg) => ({
        id: msg.id,
        conversation_id: msg.conversationId,
        role: msg.role,
        content: msg.content,
        tokens_used: msg.tokensUsed,
        created_at: msg.createdAt,
      }));
    } catch (error: any) {
      logger.error('Get messages by conversation id error', { error: error.message });
      throw error;
    }
  }

  // Initialize database schema (for migrations)
  async initializeSchema(): Promise<void> {
    // Schema is now managed by Drizzle migrations
    // Run migrations using: npm run db:push or npm run db:migrate
    logger.info('Database schema managed by Drizzle migrations');
  }
}

export const dbService = new DatabaseService();
