
import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

const CHATBOT_API_URL = process.env.CHATBOT_API_URL;
const CHATBOT_API_KEY = process.env.CHATBOT_API_KEY;

// POST /api/chatbot/chat
router.post('/chat', authenticateToken, async (req, res) => {
  try {
    const { message } = req.body;

    // Validate the user's message
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid message.'
      });
    }

    // Check server-side chatbot configuration
    if (!CHATBOT_API_URL || !CHATBOT_API_KEY) {
      return res.status(503).json({
        success: false,
        message: 'Chatbot service is not configured.'
      });
    }

    // Use the authenticated customer's ID, never a browser-supplied ID
    const customerId = req.user.id;

    const chatbotResponse = await fetch(
      `${CHATBOT_API_URL.replace(/\/+$/, '')}/chat`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': CHATBOT_API_KEY
        },
        body: JSON.stringify({
          customer_id: customerId,
          message: message.trim()
        }),
        signal: AbortSignal.timeout(30000)
      }
    );

    const data = await chatbotResponse.json().catch(() => ({}));

    if (!chatbotResponse.ok) {
      console.error('FastAPI chatbot returned HTTP status:', chatbotResponse.status);

      return res.status(502).json({
        success: false,
        message: 'The AI assistant could not process your request.'
      });
    }

    const reply = data.reply || data.response || data.ai_response;

    if (typeof reply !== 'string' || !reply.trim()) {
      return res.status(502).json({
        success: false,
        message: 'The AI assistant returned an invalid response.'
      });
    }

    return res.json({
      success: true,
      reply: reply.trim()
    });

  } catch (error) {
    console.error('Chatbot proxy error:', error.name);

    return res.status(error.name === 'TimeoutError' ? 504 : 502).json({
      success: false,
      message: error.name === 'TimeoutError'
        ? 'The AI assistant took too long to respond.'
        : 'Unable to connect to the AI assistant.'
    });
  }
});

export default router;
