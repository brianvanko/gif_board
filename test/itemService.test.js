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
const Item = underVitest ? require('../item/models/item.js') : null;
const itemService = underVitest ? require('../item/services/itemService.js') : null;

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

  it('getAll returns the items from Item.find', () => {
    const items = [{ name: 'one' }, { name: 'two' }];
    vi.spyOn(Item, 'find').mockImplementation((cb) => cb(null, items));
    const res = fakeRes();
    itemService.getAll({}, res);
    expect(res.json).toHaveBeenCalledWith(items);
  });

  it('createItem saves the body fields and answers item created', () => {
    let saved;
    vi.spyOn(Item.prototype, 'save').mockImplementation(function (cb) {
      saved = this;
      cb(null);
    });
    const res = fakeRes();
    const body = { name: 'cat', description: 'a cat', thumb: 'cat.gif', category: 'funny' };
    itemService.createItem({ body }, res);
    expect(saved.name).toBe('cat');
    expect(saved.description).toBe('a cat');
    expect(saved.thumb).toBe('cat.gif');
    expect(saved.category).toBe('funny');
    expect(res.json).toHaveBeenCalledWith({ msg: 'item created' });
  });

  it('findItem returns the item from Item.findById', () => {
    const item = { name: 'one' };
    const spy = vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(null, item));
    const res = fakeRes();
    itemService.findItem({ params: { item_id: 'abc' } }, res);
    expect(spy).toHaveBeenCalledWith('abc', expect.any(Function));
    expect(res.json).toHaveBeenCalledWith(item);
  });

  it('editItem changes only the truthy fields and answers Item updated', () => {
    const item = { name: 'old', description: 'old d', thumb: 'old.gif', category: 'OLD', save: vi.fn((cb) => cb(null)) };
    vi.spyOn(Item, 'findById').mockImplementation((id, cb) => cb(null, item));
    const res = fakeRes();
    itemService.editItem({ params: { item_id: 'abc' }, body: { name: 'new', description: '' } }, res);
    expect(item.name).toBe('new');
    expect(item.description).toBe('old d');
    expect(item.thumb).toBe('old.gif');
    expect(item.category).toBe('OLD');
    expect(item.save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ msg: 'Item updated' });
  });

  it('deleteItem removes by _id and answers Successfully deleted', () => {
    const spy = vi.spyOn(Item, 'remove').mockImplementation((q, cb) => cb(null));
    const res = fakeRes();
    itemService.deleteItem({ params: { item_id: 'abc' } }, res);
    expect(spy).toHaveBeenCalledWith({ _id: 'abc' }, expect.any(Function));
    expect(res.json).toHaveBeenCalledWith({ msg: 'Successfully deleted' });
  });

  it('getItemsByCategory queries with the upper-cased category', () => {
    const items = [{ name: 'one' }];
    const spy = vi.spyOn(Item, 'find').mockImplementation((q, cb) => cb(null, items));
    const res = fakeRes();
    itemService.getItemsByCategory({ params: { name: 'funny' } }, res);
    expect(spy).toHaveBeenCalledWith({ category: 'FUNNY' }, expect.any(Function));
    expect(res.json).toHaveBeenCalledWith(items);
  });
});
