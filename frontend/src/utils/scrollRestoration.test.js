import test from 'node:test';
import assert from 'node:assert/strict';
import { readScrollPosition, saveScrollPosition, SCROLL_POSITIONS_STORAGE_KEY } from './scrollRestoration.js';

function createStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, String(value)),
  };
}

test('stores and restores positions by browser history entry', () => {
  const storage = createStorage();
  assert.equal(saveScrollPosition('entry-a', 420, storage), true);
  assert.equal(saveScrollPosition('entry-b', 95, storage), true);
  assert.equal(readScrollPosition('entry-a', storage), 420);
  assert.equal(readScrollPosition('entry-b', storage), 95);
  assert.equal(readScrollPosition('missing', storage), 0);
  assert.equal(storage.getItem(SCROLL_POSITIONS_STORAGE_KEY) !== null, true);
});

test('handles invalid positions and unavailable storage without throwing', () => {
  assert.equal(readScrollPosition('entry-a', { getItem: () => '{' }), 0);
  assert.equal(saveScrollPosition('entry-a', Number.NaN, createStorage()), false);
  assert.equal(saveScrollPosition('', 50, createStorage()), false);
});