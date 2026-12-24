import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { clientOrigins, clientAppUrl } from './src/config/client-urls.js';

const primary = 'https://first.example.test';
const secondary = 'https://second.example.test';
const unknown = 'https://second.example.test.invalid';

process.env.CLIENT_URL = primary + ',' + secondary;
process.env.SESSION_SECRET = 'only-for-local-http-tests';
const { default: App } = await import('./src/app/app.js');

test('CLIENT_URL normalizes configured origins without trusting partial matches or wildcards', t => {
  const previous = process.env.CLIENT_URL;
  t.after(() => { process.env.CLIENT_URL = previous; });
  process.env.CLIENT_URL = ' ' + primary + '/, , ' + secondary + ':443/, ' + primary + ',*,https://*.example.test,https://bad.test/path,https://a@b,not-a-url';
  assert.deepEqual(clientOrigins(), [primary, secondary]);
  assert.equal(clientAppUrl(secondary), secondary);
  assert.equal(clientAppUrl(unknown), primary);
  process.env.CLIENT_URL = 'http://localhost:5177/';
  assert.deepEqual(clientOrigins(), ['http://localhost:5177']);
  assert.equal(clientAppUrl(), 'http://localhost:5177');
});

test('Express allows both configured domains on GET and OPTIONS and excludes unrelated sites', async t => {
  // Exercise the real middleware without connecting to a database.
  const server = new App().app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  for (const origin of [primary, secondary, 'http://localhost:5177', unknown, 'null']) {
    const expected = [primary, secondary, 'http://localhost:5177'].includes(origin) ? origin : null;
    const response = await fetch(base + '/health', { headers: { Origin: origin } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('access-control-allow-origin'), expected);
    await response.text();
    const options = await fetch(base + '/api/rooms?limit=1', {
      method: 'OPTIONS',
      headers: { Origin: origin, 'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'authorization,content-type' }
    });
    assert.equal(options.status, 204);
    assert.equal(options.headers.get('access-control-allow-origin'), expected);
    if (expected) {
      assert.equal(options.headers.get('access-control-allow-credentials'), 'true');
      assert.match(options.headers.get('access-control-allow-headers'), /authorization/i);
      assert.match(response.headers.get('vary'), /origin/i);
    }
  }
});

test('Google and VNPay redirects use one configured website instead of the entire list', async () => {
  const { default: oauth } = await import('./src/modules/auth/auth.controller.js');
  const { default: vnpay } = await import('./src/modules/vnpay/vnpay.controller.js');
  const res = { redirect: url => new URL(url) };
  const login = await oauth.googleCallback({}, res);
  assert.equal(login.href, primary + '/auth/login');
  const payment = await vnpay.handleVNPayReturn({ query: {} }, res);
  assert.equal(payment.origin, primary);
  assert.equal(payment.pathname, '/payment/return');
});
