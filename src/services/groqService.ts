import { groqClient, groqConfig } from '../config/groq.config';
import { GroqMessage, GroqChatRequest, GroqChatResponse } from '../types/groq.types';
import { logger } from '../utils/logger';

export class GroqService {
  async chatCompletion(
    messages: GroqMessage[],
    options: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
      topP?: number;
      stream?: boolean;
    } = {}
  ): Promise<GroqChatResponse> {
    try {
      const request: GroqChatRequest = {
        messages,
        model: options.model || groqConfig.defaultModel,
        temperature: options.temperature ?? groqConfig.defaultTemperature,
        max_tokens: options.maxTokens ?? groqConfig.defaultMaxTokens,
        top_p: options.topP ?? groqConfig.defaultTopP,
        stream: options.stream || false,
      };

      logger.info('Calling Groq API', { model: request.model, messageCount: messages.length });

      const response = await groqClient.chat.completions.create(request);
      
      return response as GroqChatResponse;
    } catch (error: any) {
      logger.error('Groq API error', { error: error.message });
      throw new Error(`Groq API error: ${error.message}`);
    }
  }

  async streamChatCompletion(
    messages: GroqMessage[],
    options: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
      topP?: number;
    } = {}
  ): Promise<AsyncIterable<any>> {
    try {
      const request: GroqChatRequest = {
        messages,
        model: options.model || groqConfig.defaultModel,
        temperature: options.temperature ?? groqConfig.defaultTemperature,
        max_tokens: options.maxTokens ?? groqConfig.defaultMaxTokens,
        top_p: options.topP ?? groqConfig.defaultTopP,
        stream: true,
      };

      logger.info('Calling Groq API (streaming)', { model: request.model });

      const stream = await groqClient.chat.completions.create(request);
      return stream as AsyncIterable<any>;
    } catch (error: any) {
      logger.error('Groq API streaming error', { error: error.message });
      throw new Error(`Groq API streaming error: ${error.message}`);
    }
  }

  async listModels(): Promise<string[]> {
    // Groq SDK doesn't have a models.list() endpoint, so we return known models
    return [
      'mixtral-8x7b-32768',
      'llama2-70b-4096',
      'gemma-7b-it',
    ];
  }
}

export const groqService = new GroqService();
