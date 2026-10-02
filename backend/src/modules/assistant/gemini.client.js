import { ASSISTANT_LIMITS, AssistantError, FALLBACK_MODELS, getApiKeys } from './assistant.config.js';

class ProviderError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}

/** Chỉ chịu trách nhiệm HTTP và fallback; không biết về khách sạn hay database. */
export class GeminiClient {
  constructor({ fetchImpl = fetch, models = FALLBACK_MODELS, keys = getApiKeys, now = Date.now } = {}) {
    this.fetchImpl = fetchImpl;
    this.models = models;
    this.keys = keys;
    this.now = now;
    this.nextKeyIndex = 0;
    this.cooldowns = new Map();
  }

  async generate(model, key, body, deadline) {
    const remaining = deadline - this.now();
    if (remaining <= 0) throw new ProviderError(504, 'TIMEOUT');
    let response;
    try {
      response = await this.fetchImpl(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(Math.min(ASSISTANT_LIMITS.providerTimeoutMs, remaining))
        }
      );
    } catch {
      throw new ProviderError(503, 'NETWORK_ERROR');
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.error) {
      const status = data.error?.status === 'RESOURCE_EXHAUSTED' ? 429 : response.status;
      // Không log toàn bộ error body: một số API đưa thông tin key vào thông báo.
      throw new ProviderError(status, data.error?.status || 'PROVIDER_ERROR');
    }
    return data;
  }

  /**
   * Mỗi attempt chạy TRỌN cuộc hội thoại + các tool calls bằng cùng model/key.
   * Nếu quota hết giữa chừng, chạy lại các bước đọc dữ liệu với model kế tiếp.
   * Không chuyển thought signature của một model sang model khác.
   */
  async withFallback(runConversation) {
    const keys = this.keys();
    if (!keys.length) throw new AssistantError('Trợ lý chưa được cấu hình. Vui lòng liên hệ quản trị viên.');
    const start = this.nextKeyIndex++ % keys.length;
    const deadline = this.now() + ASSISTANT_LIMITS.requestTimeoutMs;
    for (let offset = 0; offset < keys.length; offset++) {
      const index = (start + offset) % keys.length;
      for (const model of this.models) {
        if (this.now() >= deadline) break;
        const slot = `${index}:${model}`;
        if ((this.cooldowns.get(slot) || 0) > this.now()) continue;
        try {
          return await runConversation({
            model,
            generate: body => this.generate(model, keys[index], body, deadline)
          });
        } catch (error) {
          if (!(error instanceof ProviderError)) throw error;
          if (error.status === 400) {
            console.error('[Gemini] Invalid request payload', { model, code: error.code });
            throw new AssistantError('Trợ lý chưa xử lý được yêu cầu này. Vui lòng thử một câu hỏi khác.', 502, 'GEMINI_BAD_REQUEST');
          }
          console.warn('[Gemini] Fallback', { model, keyIndex: index + 1, status: error.status });
          if (error.status === 401 || error.status === 403) break; // Chuyển key; không lặp model với key bị từ chối.
          const cooldownMs = error.status === 404 ? 3600000 : 60000;
          this.cooldowns.set(slot, this.now() + cooldownMs);
        }
      }
    }
    throw new AssistantError('Hệ thống trợ lý ảo đang tạm thời quá tải, xin vui lòng thử lại sau giây lát.');
  }
}

export default new GeminiClient();
