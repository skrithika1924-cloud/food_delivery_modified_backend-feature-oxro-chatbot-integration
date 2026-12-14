
import { getStoredToken } from './authService';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api'
).replace(/\/+$/, '');

export async function sendAIChatMessage(messages, { signal } = {}) {
  const token = getStoredToken();

  if (!token) {
    throw new Error('Please log in to use the AI assistant.');
  }

  const lastUserMessage = [...messages]
    .reverse()
    .find((item) => item.role === 'user');

  if (!lastUserMessage?.content?.trim()) {
    throw new Error('Please enter a message.');
  }

  const response = await fetch(`${API_BASE_URL}/chatbot/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      message: lastUserMessage.content.trim()
    }),
    signal
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || `The assistant service returned an error (${response.status}).`
    );
  }

  if (typeof data.reply !== 'string' || !data.reply.trim()) {
    throw new Error('The assistant returned an invalid response.');
  }

  return {
    configured: true,
    reply: data.reply.trim()
  };
}
