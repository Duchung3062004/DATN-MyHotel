import express from 'express';
import { optionalAuth } from '../../middlewares/auth.middleware.js';
import { AssistantError } from './assistant.config.js';
import { validateConversation } from './assistant.validation.js';
import assistantService from './assistant.service.js';

const router = express.Router();
const clients = new Map();
let activeRequests = 0;

// Giới hạn riêng cho chat để một người không tiêu hết quota Gemini của website.
function reserveRequest(ip) {
  const now = Date.now();
  for (const [key, value] of clients) if (value.until <= now && !value.active) clients.delete(key);
  let client = clients.get(ip);
  if (!client) {
    if (clients.size >= 1000) throw new AssistantError('Trợ lý đang bận. Vui lòng thử lại sau.', 429, 'CHAT_RATE_LIMIT');
    client = { count: 0, until: now + 60000, active: false };
    clients.set(ip, client);
  }
  if (client.until <= now) { client.count = 0; client.until = now + 60000; }
  if (client.active || client.count >= 10 || activeRequests >= 4) {
    throw new AssistantError('Vui lòng chờ câu trả lời hoặc thử lại sau một phút.', 429, 'CHAT_RATE_LIMIT');
  }
  client.count++;
  client.active = true;
  activeRequests++;
  return () => { client.active = false; activeRequests--; };
}

router.post('/chat', optionalAuth, async (req, res) => {
  let release;
  try {
    const contents = validateConversation(req.body);
    release = reserveRequest(req.ip);
    const data = await assistantService.chat(contents, { userId: req.user?.id });
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AssistantError) {
      res.status(error.status).json({ success: false, message: error.message, code: error.code });
    } else {
      console.error('[Assistant] Request failed', { error: error.name });
      res.status(500).json({ success: false, message: 'Trợ lý gặp sự cố. Vui lòng thử lại sau.', code: 'ASSISTANT_ERROR' });
    }
  } finally {
    release?.();
  }
});

export default router;
