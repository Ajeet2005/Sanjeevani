import test from 'node:test';
import assert from 'node:assert/strict';
import { readDemoVendorOrderRows, VENDOR_ORDERS_STORAGE_KEY } from './vendorOrderSeeds.js';

test('vendor financial rows are scoped by their owning vendor and keep historical commission', () => {
  const savedRows = [
    { id: 'ORD-E', name: 'Everest sale', amount: 1000, status: 'Completed' },
    { id: 'ORD-P', name: 'Pokhara sale', amount: 500, status: 'Completed', vendorId: 'vendor-pokhara' },
  ];
  const storage = {
    getItem(key) {
      return key === VENDOR_ORDERS_STORAGE_KEY ? JSON.stringify(savedRows) : null;
    },
  };

  const everestRows = readDemoVendorOrderRows('vendor-everest', storage);
  const pokharaRows = readDemoVendorOrderRows('vendor-pokhara', storage);
  assert.deepEqual(everestRows.map(({ id }) => id), ['ORD-E']);
  assert.deepEqual(pokharaRows.map(({ id }) => id), ['ORD-P']);
  assert.equal(everestRows[0].commissionRate, 10);
  assert.equal(pokharaRows[0].paymentStatus, 'Paid');
});

test('vendor demo ledger falls back to existing seeded completed purchases', () => {
  const storage = { getItem: () => null };
  const rows = readDemoVendorOrderRows('vendor-everest', storage);
  assert.ok(rows.some((row) => row.id === 'ORD-2816' && row.status === 'Completed'));
  assert.deepEqual(readDemoVendorOrderRows('vendor-pokhara', storage), []);
});