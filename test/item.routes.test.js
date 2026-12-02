import { createRequire } from 'node:module';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';

// CommonJS app code: share one require-cache instance with the service.
const require = createRequire(import.meta.url);
const express = require('express');
const bodyParser = require('body-parser');
const Item = require('../item/models/item.js');
const itemRoutes = require('../item/routes/item.routes.js');

function makeApp() {
  const app = express();
  app.use(bodyParser.json());
  itemRoutes(app, express);
  return app;
}

describe('item routes', () => {
  let app;
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    app = makeApp();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('GET /api/items answers the stubbed list', async () => {
    const items = [{ name: 'a' }];
    vi.spyOn(Item, 'find').mockImplementation((cb) => cb(null, items));
    const res = await request(app).get('/api/items');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(items);
  });

  it('POST /api/items answers item created', async () => {
    const save = vi.spyOn(Item.prototype, 'save').mockImplementation(function (cb) {
      cb(null);
    });
    const res = await request(app).post('/api/items').send({ name: 'n', category: 'c' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ msg: 'item created' });
    expect(save.mock.contexts[0].name).toBe('n');
  });

  it('GET /api/items/:item_id answers the stubbed item', async () => {
    const found = { name: 'a' };
    const findById = vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(null, found));
    const res = await request(app).get('/api/items/5');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(found);
    expect(findById.mock.calls[0][0]).toBe('5');
  });

  it('PUT /api/items/:item_id answers Item updated', async () => {
    const doc = { name: 'old', save: vi.fn((cb) => cb(null)) };
    vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(null, doc));
    const res = await request(app).put('/api/items/5').send({ name: 'new' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ msg: 'Item updated' });
    expect(doc.name).toBe('new');
  });

  it('DELETE /api/items/:item_id answers Successfully deleted', async () => {
    const remove = vi.spyOn(Item, 'remove').mockImplementation((query, cb) => cb(null));
    const res = await request(app).delete('/api/items/5');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ msg: 'Successfully deleted' });
    expect(remove.mock.calls[0][0]).toEqual({ _id: '5' });
  });

  it('GET /api/category/:name queries the upper-cased category', async () => {
    const items = [{ name: 'cat gif' }];
    const find = vi.spyOn(Item, 'find').mockImplementation((query, cb) => cb(null, items));
    const res = await request(app).get('/api/category/cats');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(items);
    expect(find.mock.calls[0][0]).toEqual({ category: 'CATS' });
  });
});
