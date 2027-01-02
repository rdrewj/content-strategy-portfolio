import assert from 'node:assert/strict';
import test from 'node:test';

for (const route of ['crawl', 'analyze', 'critique']) {
  test(`/api/${route} preserves the retired interface`, async (t) => {
    const original = process.env.ENABLE_RETIRED_TOOLS;
    t.after(() => {
      if (original === undefined) delete process.env.ENABLE_RETIRED_TOOLS;
      else process.env.ENABLE_RETIRED_TOOLS = original;
    });
    delete process.env.ENABLE_RETIRED_TOOLS;
    const { default: handler } = await import(`../api/${route}.js`);
    async function request(method) {
      const headers = {};
      const res = {
        setHeader(name, value) { headers[name] = value; },
        status(code) { this.code = code; return this; },
        end() { this.ended = true; },
        json(body) { this.body = body; },
      };
      await handler({ method, headers: {} }, res);
      assert.equal(headers['Access-Control-Allow-Methods'], 'POST, OPTIONS');
      return [res.code, res.body ?? res.ended];
    }
    assert.deepEqual(await request('OPTIONS'), [200, true]);
    assert.deepEqual(await request('GET'), [405, { error: 'Method not allowed' }]);
    const gone = [410, { error: 'This prototype has been retired.' }];
    assert.deepEqual(await request('POST'), gone);
    if (route === 'crawl') {
      process.env.ENABLE_RETIRED_TOOLS = 'true';
      assert.deepEqual(await request('POST'), gone);
    }
  });
}
