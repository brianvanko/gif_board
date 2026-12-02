import { createRequire } from 'node:module';
import nodeTest from 'node:test';

// These tests need Vitest (`npm test`). Under plain `node --test` they are
// reported as skipped instead of failing on the missing runner.
const underVitest = Boolean(process.env.VITEST);
const noop = () => {};
const { describe, it, expect, vi, beforeEach, afterEach } = underVitest
  ? await import('vitest')
  : {
      describe: (name) => nodeTest.describe(name, { skip: 'run with npm test (Vitest)' }, noop),
      it: noop, expect: noop, vi: {}, beforeEach: noop, afterEach: noop,
    };
const require = createRequire(import.meta.url);
const request = underVitest ? (await import('supertest')).default : null;
const express = underVitest ? require('express') : null;
const Item = underVitest ? require('../item/models/item.js') : null;
const mountRoutes = underVitest ? require('../item/routes/item.routes') : null;

function makeApp() {
  const app = express();
  app.use(express.json());
  mountRoutes(app, express);
  return app;
}

describe('item routes', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('GET /api/items returns all items', async () => {
    const items = [{ name: 'one' }];
    vi.spyOn(Item, 'find').mockImplementation((cb) => cb(null, items));
    const res = await request(makeApp()).get('/api/items');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(items);
  });

  it('POST /api/items creates an item', async () => {
    let saved;
    vi.spyOn(Item.prototype, 'save').mockImplementation(function (cb) {
      saved = this;
      cb(null);
    });
    const res = await request(makeApp()).post('/api/items').send({ name: 'cat', category: 'funny' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ msg: 'item created' });
    expect(saved.name).toBe('cat');
  });

  it('GET /api/items/:item_id returns one item', async () => {
    const item = { name: 'one' };
    vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(null, item));
    const res = await request(makeApp()).get('/api/items/abc');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(item);
  });

  it('PUT /api/items/:item_id updates an item', async () => {
    const item = { name: 'old', save: vi.fn((cb) => cb(null)) };
    vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(null, item));
    const res = await request(makeApp()).put('/api/items/abc').send({ name: 'new' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ msg: 'Item updated' });
    expect(item.name).toBe('new');
  });

  it('DELETE /api/items/:item_id deletes an item', async () => {
    const spy = vi.spyOn(Item, 'remove').mockImplementation((q, cb) => cb(null));
    const res = await request(makeApp()).delete('/api/items/abc');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ msg: 'Successfully deleted' });
    expect(spy).toHaveBeenCalledWith({ _id: 'abc' }, expect.any(Function));
  });

  it('GET /api/category/:name queries the upper-cased category', async () => {
    const items = [{ name: 'one' }];
    const spy = vi.spyOn(Item, 'find').mockImplementation((q, cb) => cb(null, items));
    const res = await request(makeApp()).get('/api/category/funny');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(items);
    expect(spy).toHaveBeenCalledWith({ category: 'FUNNY' }, expect.any(Function));
  });
});
