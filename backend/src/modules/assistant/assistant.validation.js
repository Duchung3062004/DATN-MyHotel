import { ASSISTANT_LIMITS, AssistantError } from './assistant.config.js';

function invalid(message) { throw new AssistantError(message, 400, 'INVALID_CHAT_INPUT'); }

/** Client chỉ gửi text user/model. System prompt và tool responses luôn do server tạo. */
export function validateConversation(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) invalid('Nội dung yêu cầu không hợp lệ.');
  if (typeof body.message !== 'string' || !body.message.trim()) invalid('Vui lòng nhập câu hỏi.');
  const message = body.message.trim();
  if (message.length > ASSISTANT_LIMITS.messageLength) invalid('Câu hỏi tối đa 2.000 ký tự.');
  const history = body.history ?? [];
  if (!Array.isArray(history) || history.length > ASSISTANT_LIMITS.historyMessages || history.length % 2 !== 0) {
    invalid('Lịch sử hội thoại không hợp lệ hoặc quá dài.');
  }
  let characters = message.length;
  const contents = history.map((item, index) => {
    const expectedRole = index % 2 === 0 ? 'user' : 'model';
    if (item?.role !== expectedRole || typeof item.text !== 'string' || !item.text.trim() || item.text.length > 6000) {
      invalid('Lịch sử phải luân phiên user/model và chỉ chứa văn bản.');
    }
    characters += item.text.length;
    return { role: expectedRole, parts: [{ text: item.text.trim() }] };
  });
  if (characters > ASSISTANT_LIMITS.historyCharacters) invalid('Hội thoại quá dài. Vui lòng bắt đầu cuộc trò chuyện mới.');
  contents.push({ role: 'user', parts: [{ text: message }] });
  return contents;
}
