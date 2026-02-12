import Groq from 'groq-sdk';
import { config } from './env';

export const groqClient = new Groq({
  apiKey: config.groq.apiKey,
});

export const groqConfig = {
  defaultModel: config.groq.defaultModel,
  defaultTemperature: 0.7,
  defaultMaxTokens: 2048,
  defaultTopP: 1.0,
};
