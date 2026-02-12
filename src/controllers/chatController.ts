import { Response } from 'express';
import { AuthRequest, ChatMessageRequest } from '../types/request.types';
import { dbService } from '../services/databaseService';
import { groqService } from '../services/groqService';
import { successResponse, errorResponse } from '../utils/formatters';
import { chatMessageSchema } from '../utils/validators';
import { logger } from '../utils/logger';
import { config } from '../config/env';

export async function sendMessage(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json(errorResponse('Not authenticated', 'UNAUTHORIZED'));
      return;
    }

    const validated = chatMessageSchema.parse(req.body) as ChatMessageRequest;
    const userId = req.userId;

    let conversationId = validated.conversationId;

    // Create conversation if it doesn't exist
    if (!conversationId) {
      const conversation = await dbService.createConversation(
        userId,
        validated.message.substring(0, 100), // Use first 100 chars as title
        validated.model || config.groq.defaultModel
      );
      conversationId = conversation.id;
    } else {
      // Verify conversation belongs to user
      const conversation = await dbService.getConversationById(conversationId, userId);
      if (!conversation) {
        res.status(404).json(errorResponse('Conversation not found', 'NOT_FOUND'));
        return;
      }
    }

    // Save user message
    await dbService.createMessage(conversationId, 'user', validated.message);

    // Get conversation history
    const history = await dbService.getMessagesByConversationId(conversationId, userId);
    const messages = history.map(msg => ({
      role: msg.role,
      content: msg.content,
    }));

    // Call Groq API
    const response = await groqService.chatCompletion(messages, {
      model: validated.model,
      temperature: validated.temperature,
    });

    const assistantMessage = response.choices[0]?.message?.content || '';
    const tokensUsed = response.usage?.total_tokens || null;

    // Save assistant message
    await dbService.createMessage(
      conversationId,
      'assistant',
      assistantMessage,
      tokensUsed
    );

    logger.info('Message sent', {
      userId,
      conversationId,
      tokensUsed,
    });

    res.json(successResponse({
      response: assistantMessage,
      messageId: conversationId,
      conversationId,
      tokensUsed,
    }));
  } catch (error: any) {
    logger.error('Send message error', { error: error.message });
    if (error.name === 'ZodError') {
      res.status(400).json(errorResponse(error.errors[0].message, 'VALIDATION_ERROR'));
      return;
    }
    res.status(500).json(errorResponse('Failed to send message', 'MESSAGE_ERROR'));
  }
}

export async function streamMessage(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json(errorResponse('Not authenticated', 'UNAUTHORIZED'));
      return;
    }

    const validated = chatMessageSchema.parse(req.body) as ChatMessageRequest;
    const userId = req.userId;

    let conversationId = validated.conversationId;

    // Create conversation if it doesn't exist
    if (!conversationId) {
      const conversation = await dbService.createConversation(
        userId,
        validated.message.substring(0, 100),
        validated.model || config.groq.defaultModel
      );
      conversationId = conversation.id;
    } else {
      const conversation = await dbService.getConversationById(conversationId, userId);
      if (!conversation) {
        res.status(404).json(errorResponse('Conversation not found', 'NOT_FOUND'));
        return;
      }
    }

    // Save user message
    await dbService.createMessage(conversationId, 'user', validated.message);

    // Get conversation history
    const history = await dbService.getMessagesByConversationId(conversationId, userId);
    const messages = history.map(msg => ({
      role: msg.role,
      content: msg.content,
    }));

    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let fullResponse = '';
    let tokensUsed = 0;

    try {
      const stream = await groqService.streamChatCompletion(messages, {
        model: validated.model,
        temperature: validated.temperature,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content, done: false })}\n\n`);
        }
      }

      // Save assistant message
      await dbService.createMessage(
        conversationId,
        'assistant',
        fullResponse,
        tokensUsed
      );

      res.write(`data: ${JSON.stringify({ content: '', done: true, conversationId })}\n\n`);
      res.end();
    } catch (streamError: any) {
      logger.error('Stream error', { error: streamError.message });
      res.write(`data: ${JSON.stringify({ error: 'Stream error occurred', done: true })}\n\n`);
      res.end();
    }
  } catch (error: any) {
    logger.error('Stream message error', { error: error.message });
    if (error.name === 'ZodError') {
      res.status(400).json(errorResponse(error.errors[0].message, 'VALIDATION_ERROR'));
      return;
    }
    res.status(500).json(errorResponse('Failed to stream message', 'STREAM_ERROR'));
  }
}

export async function getConversationHistory(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json(errorResponse('Not authenticated', 'UNAUTHORIZED'));
      return;
    }

    const { conversationId } = req.params;
    const userId = req.userId;

    // Verify conversation belongs to user
    const conversation = await dbService.getConversationById(conversationId, userId);
    if (!conversation) {
      res.status(404).json(errorResponse('Conversation not found', 'NOT_FOUND'));
      return;
    }

    const messages = await dbService.getMessagesByConversationId(conversationId, userId);

    res.json(successResponse({ messages }));
  } catch (error: any) {
    logger.error('Get history error', { error: error.message });
    res.status(500).json(errorResponse('Failed to get conversation history', 'HISTORY_ERROR'));
  }
}

export async function createConversation(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json(errorResponse('Not authenticated', 'UNAUTHORIZED'));
      return;
    }

    const { title } = req.body;
    const conversation = await dbService.createConversation(
      req.userId,
      title || null,
      config.groq.defaultModel
    );

    res.status(201).json(successResponse({ conversationId: conversation.id }));
  } catch (error: any) {
    logger.error('Create conversation error', { error: error.message });
    res.status(500).json(errorResponse('Failed to create conversation', 'CONVERSATION_ERROR'));
  }
}

export async function deleteConversation(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json(errorResponse('Not authenticated', 'UNAUTHORIZED'));
      return;
    }

    const { id } = req.params;
    const deleted = await dbService.deleteConversation(id, req.userId);

    if (!deleted) {
      res.status(404).json(errorResponse('Conversation not found', 'NOT_FOUND'));
      return;
    }

    res.json(successResponse({ success: true }));
  } catch (error: any) {
    logger.error('Delete conversation error', { error: error.message });
    res.status(500).json(errorResponse('Failed to delete conversation', 'DELETE_ERROR'));
  }
}

export async function getConversations(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json(errorResponse('Not authenticated', 'UNAUTHORIZED'));
      return;
    }

    const conversations = await dbService.getConversationsByUserId(req.userId);
    res.json(successResponse({ conversations }));
  } catch (error: any) {
    logger.error('Get conversations error', { error: error.message });
    res.status(500).json(errorResponse('Failed to get conversations', 'CONVERSATIONS_ERROR'));
  }
}
