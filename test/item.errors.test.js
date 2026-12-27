import { createRequire } from 'node:module';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';

// CommonJS app code: share one require-cache instance with the service.
const require = createRequire(import.meta.url);
const express = require('express');
const bodyParser = require('body-parser');
const Item = require('../item/models/item.js');
const itemRoutes = require('../item/routes/item.routes.js');
const itemService = require('../item/services/itemService.js');

function makeApp() {
  const app = express();
  app.use(bodyParser.json());
  itemRoutes(app, express);
  return app;
}

const notFound = { error: 'item not found' };
const internal = { error: 'internal error' };
const dbError = () => new Error('secret database detail');
const castError = () => Object.assign(new Error('Cast to ObjectId failed'), { name: 'CastError' });

// Calls a handler directly, so a second response shows up as a second call.
function fakeRes() {
  const res = { status: vi.fn(() => res), json: vi.fn(), send: vi.fn() };
  return res;
}

function expectOneResponse(res, status, body) {
  expect(res.status.mock.calls).toEqual([[status]]);
  expect(res.json.mock.calls).toEqual([[body]]);
  expect(res.send).not.toHaveBeenCalled();
}

describe('item error responses', () => {
  let app;
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    app = makeApp();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe.each([
    ['no item matches', null],
    ['the id is malformed', castError],
  ])('404 when %s', (_, makeError) => {
    const err = () => (makeError ? makeError() : null);

    it.each(['get', 'put'])('%s answers item not found', async (method) => {
      vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(err(), makeError ? undefined : null));
      const res = await request(app)[method]('/api/items/5').send({ name: 'new' });
      expect(res.status).toBe(404);
      expect(res.body).toEqual(notFound);
    });

    it('delete answers item not found', async () => {
      vi.spyOn(Item, 'remove').mockImplementation((query, cb) =>
        cb(err(), makeError ? undefined : { result: { ok: 1, n: 0 } })
      );
      const res = await request(app).delete('/api/items/5');
      expect(res.status).toBe(404);
      expect(res.body).toEqual(notFound);
    });
  });

  it('delete answers success when one item was removed', async () => {
    vi.spyOn(Item, 'remove').mockImplementation((query, cb) => cb(null, { result: { ok: 1, n: 1 } }));
    const res = await request(app).delete('/api/items/5');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ msg: 'Successfully deleted' });
  });

  const params = { item_id: '5', name: 'cats' };

  it.each([
    ['getAll', () => vi.spyOn(Item, 'find').mockImplementation((cb) => cb(dbError()))],
    ['getItemsByCategory', () => vi.spyOn(Item, 'find').mockImplementation((q, cb) => cb(dbError()))],
    ['findItem', () => vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(dbError()))],
    ['editItem', () => vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(dbError()))],
    ['deleteItem', () => vi.spyOn(Item, 'remove').mockImplementation((q, cb) => cb(dbError()))],
    ['createItem', () => vi.spyOn(Item.prototype, 'save').mockImplementation((cb) => cb(dbError()))],
  ])('%s answers one generic 500 on a database error', (handler, stub) => {
    stub();
    const res = fakeRes();
    itemService[handler]({ params, body: { name: 'new' } }, res);
    expectOneResponse(res, 500, internal);
  });

  it('editItem answers one generic 500 when saving fails', () => {
    const doc = { save: vi.fn((cb) => cb(dbError())) };
    vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(null, doc));
    const res = fakeRes();
    itemService.editItem({ params, body: {} }, res);
    expectOneResponse(res, 500, internal);
  });
});
