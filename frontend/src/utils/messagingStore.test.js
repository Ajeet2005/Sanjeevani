import test from 'node:test';
import assert from 'node:assert/strict';
import { findDemoVendor } from '../data/prescriptionVendors.js';
import {
  appendConversationMessage,
  canAccessSupportConversation,
  canAccessVendorConversation,
  readMessagingState,
} from './messagingStore.js';

const vendorConversation = { id: 'vendor-chat-1', customerId: 'customer@example.com', vendorId: 'vendor-everest', messages: [] };
const supportConversation = { id: 'support-1', customerId: 'customer@example.com', messages: [] };

test('vendor conversations are visible only to their customer and owning vendor', () => {
  assert.equal(canAccessVendorConversation({ role: 'customer', identifier: 'CUSTOMER@example.com' }, vendorConversation), true);
  assert.equal(canAccessVendorConversation({ role: 'vendor' }, vendorConversation, 'vendor-everest'), true);
  assert.equal(canAccessVendorConversation({ role: 'vendor' }, vendorConversation, 'vendor-pokhara'), false);
  assert.equal(canAccessVendorConversation({ role: 'admin' }, vendorConversation, 'vendor-everest'), false);
});

test('vendor inbox lookup rejects unknown accounts instead of defaulting to another store', () => {
  assert.equal(findDemoVendor('partners@everestpharmacy.example').id, 'vendor-everest');
  assert.equal(findDemoVendor('unknown-vendor@example.com'), null);
});

test('support conversations are visible to their customer and admin, not vendors or other customers', () => {
  assert.equal(canAccessSupportConversation({ role: 'customer', identifier: 'customer@example.com' }, supportConversation), true);
  assert.equal(canAccessSupportConversation({ role: 'customer', identifier: 'other@example.com' }, supportConversation), false);
  assert.equal(canAccessSupportConversation({ role: 'vendor' }, supportConversation), false);
  assert.equal(canAccessSupportConversation({ role: 'admin' }, supportConversation), true);
});

test('message updates affect only the requested conversation and malformed storage falls back safely', () => {
  const state = { vendorConversations: [vendorConversation], supportConversations: [supportConversation] };
  const updated = appendConversationMessage(state, 'vendorConversations', vendorConversation.id, { id: 'm1', text: 'Hello', createdAt: '2026-12-18T12:00:00.000Z' });
  assert.equal(updated.vendorConversations[0].messages.length, 1);
  assert.equal(updated.supportConversations[0].messages.length, 0);
  assert.deepEqual(readMessagingState({ getItem: () => '{bad json' }), { vendorConversations: [], supportConversations: [] });
});