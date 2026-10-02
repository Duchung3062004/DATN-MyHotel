// Giữ đúng thứ tự ưu tiên trong yêu cầu. Google có thể trả 404 cho model chưa mở.
export const FALLBACK_MODELS = [
  'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-2.5-flash-lite',
  'gemini-2.5-flash', 'gemini-3-flash', 'gemini-3.5-flash',
  'gemini-3.6-flash', 'gemini-3.7-flash', 'gemini-3.8-flash'
];

export const ASSISTANT_LIMITS = {
  messageLength: 2000, historyMessages: 20, historyCharacters: 24000,
  toolRounds: 4, toolsPerRound: 4, requestTimeoutMs: 80000, providerTimeoutMs: 15000
};

export function getApiKeys() {
  return [...new Set((process.env.GEMINI_API_KEY || '').split(',')
    .map(key => key.trim()).filter(Boolean))];
}

export class AssistantError extends Error {
  constructor(message, status = 503, code = 'ASSISTANT_UNAVAILABLE') {
    super(message);
    this.status = status;
    this.code = code;
  }
}
