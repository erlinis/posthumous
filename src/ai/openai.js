import axios from 'axios';
import { config } from '../config.js';
import { SYSTEM_PROMPT, userPromptFromMessages } from './prompt.js';

export async function generatePostmortemFromMessages(messages) {
  const payload = {
    model: config.openai.model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPromptFromMessages(messages) },
    ],
    temperature: config.openai.temperature,
    max_tokens: 1800,
  };

  const resp = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    payload,
    { headers: { Authorization: `Bearer ${config.openai.apiKey}` } }
  );

  return resp.data.choices[0].message.content;
}
