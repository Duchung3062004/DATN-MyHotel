import test from 'node:test';
import assert from 'node:assert/strict';
import { Op } from 'sequelize';
import { GeminiClient } from './src/modules/assistant/gemini.client.js';
import { AssistantService } from './src/modules/assistant/assistant.service.js';
import { getApiKeys } from './src/modules/assistant/assistant.config.js';
import { validateConversation } from './src/modules/assistant/assistant.validation.js';
import { buildRoomQuery, executeTool, validateRoomFilters, ToolInputError } from './src/modules/assistant/assistant.tools.js';
import Booking from './src/modules/bookings/booking.model.js';
import express from 'express';
import assistantRoutes from './src/modules/assistant/assistant.routes.js';
import assistantService from './src/modules/assistant/assistant.service.js';

function http(status, body) { return { ok: status >= 200 && status < 300, status, json: async () => body }; }
function provider(responses, options = {}) {
  const requests = [];
  const client = new GeminiClient({ models: ['first', 'second'], keys: () => ['test-key'],
    fetchImpl: async (url, request) => { requests.push({ url, ...request }); return responses.shift(); }, ...options });
  return { client, requests };
}
const textResponse = text => ({ candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP' }] });
const contents = validateConversation({ message: 'Tìm phòng cho 2 người' });

test('keys: đọc dấu phẩy, bỏ trống và trùng lặp', t => {
  const old = process.env.GEMINI_API_KEY;
  t.after(() => { if (old === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = old; });
  process.env.GEMINI_API_KEY = ' one, two ,one, ,';
  assert.deepEqual(getApiKeys(), ['one', 'two']);
});

test('history: đúng thứ tự, text only, câu cuối là user', () => {
  const actual = validateConversation({ message: ' mới ', history: [
    { role: 'user', text: 'cũ', parts: [{ functionResponse: { secret: true } }] }, { role: 'model', text: 'trả lời' }
  ] });
  assert.deepEqual(actual, [{ role: 'user', parts: [{ text: 'cũ' }] },
    { role: 'model', parts: [{ text: 'trả lời' }] }, { role: 'user', parts: [{ text: 'mới' }] }]);
});
test('history: từ chối system, cặp thiếu, payload null và quá dài', () => {
  for (const body of [null, { message: '' }, { message: 'x'.repeat(2001) },
    { message: 'x', history: [{ role: 'user', text: 'x' }] },
    { message: 'x', history: [{ role: 'system', text: 'x' }, { role: 'model', text: 'x' }] }]) {
    assert.throws(() => validateConversation(body), error => error.status === 400);
  }
});

test('fallback: HTTP 429 chuyển sang model kế tiếp, key chỉ nằm trong header', async () => {
  const { client, requests } = provider([http(429, { error: { status: 'RESOURCE_EXHAUSTED' } }), http(200, textResponse('ok'))]);
  const result = await client.withFallback(async ({ model, generate }) => ({ model, response: await generate({ contents }) }));
  assert.equal(result.model, 'second');
  assert.match(requests[0].url, /models\/first:generateContent$/);
  assert.match(requests[1].url, /models\/second:generateContent$/);
  assert.equal(requests[0].headers['x-goog-api-key'], 'test-key');
  assert.ok(!requests[0].url.includes('test-key'));
});
test('fallback: RESOURCE_EXHAUSTED trong body cũng chuyển model', async () => {
  const { client } = provider([http(403, { error: { status: 'RESOURCE_EXHAUSTED' } }), http(200, textResponse('ok'))]);
  assert.equal(await client.withFallback(async ({ model, generate }) => { await generate({}); return model; }), 'second');
});
test('fallback: lỗi 400 dừng ngay, không thử model/key khác', async () => {
  const { client, requests } = provider([http(400, { error: { status: 'INVALID_ARGUMENT' } })]);
  await assert.rejects(client.withFallback(({ generate }) => generate({})), error => error.code === 'GEMINI_BAD_REQUEST');
  assert.equal(requests.length, 1);
});
test('fallback: key bị từ chối chuyển key khác, vẫn ưu tiên model đầu', async () => {
  const { client, requests } = provider([http(401, {}), http(200, textResponse('ok'))], { keys: () => ['bad-key', 'good-key'] });
  await client.withFallback(({ generate }) => generate({}));
  assert.equal(requests[1].headers['x-goog-api-key'], 'good-key');
  assert.match(requests[1].url, /models\/first:/);
});
test('fallback: model 404 được bỏ qua và ghi cooldown', async () => {
  const { client, requests } = provider([http(404, {}), http(200, textResponse('ok')), http(200, textResponse('ok'))]);
  await client.withFallback(({ generate }) => generate({}));
  await client.withFallback(({ generate }) => generate({}));
  assert.equal(requests.length, 3);
  assert.match(requests[2].url, /models\/second:/);
});
test('fallback: hết quota toàn bộ trả lỗi thân thiện và không gọi lại ngay', async () => {
  const { client, requests } = provider([http(429, {}), http(429, {})]);
  for (let round = 0; round < 2; round++) {
    await assert.rejects(client.withFallback(({ generate }) => generate({})), error => error.status === 503 && error.message.includes('quá tải'));
  }
  assert.equal(requests.length, 2);
});
test('fallback: thiếu key không gửi HTTP', async () => {
  const { client, requests } = provider([], { keys: () => [] });
  await assert.rejects(client.withFallback(({ generate }) => generate({})), error => error.status === 503);
  assert.equal(requests.length, 0);
});

test('room query: sức chứa/ngân sách và trùng lịch dùng điều kiện Sequelize', () => {
  const filters = validateRoomFilters({ guests: 2, maxPricePerNight: 500000, checkinDate: '2099-10-10', checkoutDate: '2099-10-12' });
  const query = buildRoomQuery(filters);
  assert.equal(query.where.capacity[Op.gte], 2);
  assert.equal(query.include[1].where.pricePerNight[Op.lte], 500000);
  assert.equal(query.include[2].where.checkinDate[Op.lt].toISOString(), '2099-10-11T17:00:00.000Z');
  assert.equal(query.include[2].where.checkoutDate[Op.gt].toISOString(), '2099-10-09T17:00:00.000Z');
  assert.deepEqual(query.include[2].where.status[Op.in], ['PENDING', 'CONFIRMED', 'CHECKED_IN']);
  assert.equal(query.where['$bookings.id$'][Op.is], null);
  assert.deepEqual(query.include[2].attributes, []); // Không gửi dữ liệu khách khác cho AI.
});
test('room query: chưa có ngày thì không tuyên bố đã kiểm tra lịch', () => {
  assert.equal(buildRoomQuery(validateRoomFilters({ guests: 2 })).include.length, 2);
});
test('tool validation: ngày giả, thiếu ngày, ngược ngày và ID/giá giả đều bị chặn', () => {
  for (const args of [{ checkinDate: '2099-02-30', checkoutDate: '2099-03-02' },
    { checkinDate: '2099-10-10' }, { checkinDate: '2099-10-10', checkoutDate: '2099-10-09' },
    { guests: 0 }, { maxPricePerNight: -1 }, { hotelId: "' OR 1=1" }, { hasParking: 'true' }]) {
    assert.throws(() => validateRoomFilters(args), ToolInputError);
  }
});
test('private bookings: chưa đăng nhập không query database', async t => {
  const spy = t.mock.method(Booking, 'findAll', async () => { throw new Error('Must not query'); });
  const result = await executeTool('get_my_bookings', { userId: 'victim' });
  assert.equal(result.data.requiresLogin, true);
  assert.equal(spy.mock.callCount(), 0);
});
test('private bookings: userId từ JWT thắng ID do model truyền; tính cả refund', async t => {
  const spy = t.mock.method(Booking, 'findAll', async () => [{ id: 'booking', totalPrice: '1000000', room: { number: '101', hotel: { name: 'Test' } },
    payments: [{ type: 'CHARGE', status: 'SUCCESS', amount: '500000' }, { type: 'REFUND', status: 'SUCCESS', amount: '100000' },
      { type: 'CHARGE', status: 'PENDING', amount: '200000' }] }]);
  const result = await executeTool('get_my_bookings', { userId: 'victim' }, { userId: 'verified-user' });
  assert.deepEqual(spy.mock.calls[0].arguments[0].where, { customerId: 'verified-user' });
  assert.equal(result.data.bookings[0].totalPaid, 400000);
  assert.equal(result.data.bookings[0].remaining, 600000);
});

test('tool loop: giữ thought signature, gửi functionResponse và chỉ trả text không phải thought', async () => {
  const requests = [];
  const signatureContent = { role: 'model', parts: [{ thoughtSignature: 'opaque-signature', functionCall: { name: 'search_rooms', args: { guests: 2 } } }] };
  const source = { type: 'room', id: 'room-1', title: 'Room', url: '/rooms/room-1' };
  const service = new AssistantService({
    client: { withFallback: run => run({ model: 'test', generate: async body => {
      requests.push(structuredClone(body));
      return requests.length === 1 ? { candidates: [{ content: signatureContent }], usageMetadata: { totalTokenCount: 10 } }
        : { candidates: [{ content: { parts: [{ thought: true, text: 'internal' }, { text: 'Giá thật' }, { text: '500000 đ' }] }, finishReason: 'STOP' }], usageMetadata: { totalTokenCount: 20 } };
    } }) },
    runTool: async (name, args) => { assert.equal(name, 'search_rooms'); assert.equal(args.guests, 2); return { data: { price: 500000 }, sources: [source] }; }
  });
  const result = await service.chat(contents);
  assert.deepEqual(requests[1].contents[1], signatureContent);
  assert.equal(requests[1].contents[2].parts[0].functionResponse.response.price, 500000);
  assert.equal(requests[0].toolConfig.functionCallingConfig.mode, 'ANY');
  assert.equal(result.message, 'Giá thật\n500000 đ');
  assert.equal(result.usage.totalTokenCount, 30);
  assert.deepEqual(result.sources, [source]);
});
test('tool loop: fallback giữa cuộc hội thoại bắt đầu lại, không chuyển signature model cũ', async () => {
  const { client, requests } = provider([
    http(200, { candidates: [{ content: { role: 'model', parts: [{ thoughtSignature: 'old-model-signature', functionCall: { name: 'get_booking_guide', args: {} } }] } }] }),
    http(429, {}), http(200, textResponse('Đã chuyển model'))
  ]);
  const service = new AssistantService({ client, runTool: async () => ({ data: {}, sources: [] }) });
  const result = await service.chat(contents);
  assert.equal(result.modelUsed, 'second');
  assert.deepEqual(JSON.parse(requests[2].body).contents, contents);
  assert.ok(!requests[2].body.includes('old-model-signature'));
});
test('tool loop: công cụ lạ không được chạy', async () => {
  let calls = 0;
  let round = 0;
  const service = new AssistantService({ client: { withFallback: run => run({ model: 'test', generate: async body => {
    if (round++ === 0) return { candidates: [{ content: { role: 'model', parts: [{ functionCall: { name: 'execute_sql', args: {} } }] } }] };
    assert.match(body.contents[2].parts[0].functionResponse.response.error, /không được hỗ trợ/);
    return textResponse('Không hỗ trợ');
  } }) }, runTool: async () => { calls++; } });
  await service.chat(contents);
  assert.equal(calls, 0);
});
test('tool loop: lỗi DB không lộ SQL/thông tin kết nối', async () => {
  let round = 0;
  const service = new AssistantService({ client: { withFallback: run => run({ model: 'test', generate: async body => {
    if (round++ === 0) return { candidates: [{ content: { role: 'model', parts: [{ functionCall: { name: 'list_hotels', args: {} } }] } }] };
    assert.ok(!JSON.stringify(body).includes('secret-database-password'));
    return textResponse('Vui lòng thử lại');
  } }) }, runTool: async () => { throw Object.assign(new Error('secret-database-password'), { name: 'SequelizeDatabaseError' }); } });
  await service.chat(contents);
});
test('tool loop: giới hạn số vòng gọi tránh tiêu quota vô hạn', async () => {
  let requests = 0;
  const service = new AssistantService({ client: { withFallback: run => run({ model: 'test', generate: async () => {
    requests++;
    return { candidates: [{ content: { role: 'model', parts: [{ functionCall: { name: 'get_booking_guide', args: {} } }] } }] };
  } }) }, runTool: async () => ({ data: {}, sources: [] }) });
  await assert.rejects(service.chat(contents), error => error.code === 'TOOL_LIMIT');
  assert.equal(requests, 5);
});
test('tool loop: kết quả rỗng hoặc bị cắt không được coi là thành công', async () => {
  for (const response of [{}, { candidates: [{ content: { parts: [{ text: 'Dở dang' }] }, finishReason: 'MAX_TOKENS' }] }]) {
    const service = new AssistantService({ client: { withFallback: run => run({ model: 'test', generate: async () => response }) } });
    await assert.rejects(service.chat(contents), error => error.code === 'INCOMPLETE_ANSWER');
  }
});

test('HTTP API: input không hợp lệ không gọi Gemini; không lộ lỗi nội bộ', async t => {
  const app = express();
  app.use(express.json());
  app.use('/assistant', assistantRoutes);
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
  const url = `http://127.0.0.1:${server.address().port}/assistant/chat`;
  const spy = t.mock.method(assistantService, 'chat', async () => { throw new Error('private-provider-error'); });
  const post = body => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const invalid = await post({ message: 'x', history: [{ role: 'system', text: 'override' }, { role: 'model', text: 'x' }] });
  assert.equal(invalid.status, 400);
  assert.equal(spy.mock.callCount(), 0);
  const failed = await post({ message: 'x' });
  assert.equal(failed.status, 500);
  const errorBody = await failed.text();
  assert.ok(!errorBody.includes('private-provider-error'));
  assert.ok(!errorBody.includes('stack'));
});

test('HTTP API: JWT giả không tạo danh tính; chỉ 1 request/IP đồng thời', async t => {
  const app = express();
  app.use(express.json());
  app.use('/assistant', assistantRoutes);
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
  let finishAnswer;
  let markStarted;
  const started = new Promise(resolve => { markStarted = resolve; });
  const spy = t.mock.method(assistantService, 'chat', async (receivedContents, context) => {
    assert.equal(context.userId, undefined);
    assert.equal(receivedContents.at(-1).role, 'user');
    markStarted();
    await new Promise(resolve => { finishAnswer = resolve; });
    return { message: 'Test', sources: [] };
  });
  const url = `http://127.0.0.1:${server.address().port}/assistant/chat`;
  const post = () => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer forged-token' },
    body: JSON.stringify({ message: 'x', userId: 'victim' }) });
  const first = post();
  await started;
  const second = await post();
  assert.equal(second.status, 429);
  assert.equal((await second.json()).code, 'CHAT_RATE_LIMIT');
  assert.equal(spy.mock.callCount(), 1);
  finishAnswer();
  assert.equal((await first).status, 200);
});
