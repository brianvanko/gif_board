import { createRequire } from 'node:module';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// The app is CommonJS: load through require so the test and the service share
// one instance of the Item model and the spies replace what the service calls.
const require = createRequire(import.meta.url);
const Item = require('../item/models/item.js');
const itemService = require('../item/services/itemService.js');

function fakeRes() {
  return { json: vi.fn(), send: vi.fn() };
}

describe('itemService', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('createItem saves the item and answers item created', () => {
    const save = vi.spyOn(Item.prototype, 'save').mockImplementation(function (cb) {
      cb(null);
    });
    const res = fakeRes();
    itemService.createItem(
      { body: { name: 'n', description: 'd', thumb: 't', category: 'c' } },
      res
    );
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.contexts[0].name).toBe('n');
    expect(res.json).toHaveBeenCalledWith({ msg: 'item created' });
  });

  it('getAll answers the list of items', () => {
    const items = [{ name: 'a' }, { name: 'b' }];
    vi.spyOn(Item, 'find').mockImplementation((cb) => cb(null, items));
    const res = fakeRes();
    itemService.getAll({}, res);
    expect(res.json).toHaveBeenCalledWith(items);
  });

  it('findItem answers the item with the given id', () => {
    const found = { name: 'a' };
    const findById = vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(null, found));
    const res = fakeRes();
    itemService.findItem({ params: { item_id: '42' } }, res);
    expect(findById.mock.calls[0][0]).toBe('42');
    expect(res.json).toHaveBeenCalledWith(found);
  });

  it('editItem updates only the given fields and answers Item updated', () => {
    const doc = { name: 'old', description: 'old', thumb: 'old', category: 'old', save: vi.fn((cb) => cb(null)) };
    vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(null, doc));
    const res = fakeRes();
    itemService.editItem({ params: { item_id: '1' }, body: { name: 'new' } }, res);
    expect(doc.name).toBe('new');
    expect(doc.description).toBe('old');
    expect(doc.save).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith({ msg: 'Item updated' });
  });

  it('deleteItem removes by id and answers Successfully deleted', () => {
    const remove = vi.spyOn(Item, 'remove').mockImplementation((query, cb) => cb(null));
    const res = fakeRes();
    itemService.deleteItem({ params: { item_id: '7' } }, res);
    expect(remove.mock.calls[0][0]).toEqual({ _id: '7' });
    expect(res.json).toHaveBeenCalledWith({ msg: 'Successfully deleted' });
  });

  it('getItemsByCategory upper-cases the category it queries', () => {
    const items = [{ name: 'cat gif' }];
    const find = vi.spyOn(Item, 'find').mockImplementation((query, cb) => cb(null, items));
    const res = fakeRes();
    itemService.getItemsByCategory({ params: { name: 'cats' } }, res);
    expect(find.mock.calls[0][0]).toEqual({ category: 'CATS' });
    expect(res.json).toHaveBeenCalledWith(items);
  });
});
