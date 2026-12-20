import { useCallback, useEffect, useState } from 'react';
import { MessagingContext } from './messagingStore.js';
import { useAuth } from './authStore.js';
import { findDemoVendor } from '../data/prescriptionVendors.js';
import {
  appendConversationMessage,
  canAccessSupportConversation,
  canAccessVendorConversation,
  MESSAGING_STORAGE_KEY,
  readMessagingState,
} from '../utils/messagingStore.js';

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getCustomerIdentity(user, contact = {}) {
  const identifier = String(user?.role === 'customer' ? user.identifier : contact.email || '').trim().toLowerCase();
  return {
    customerId: identifier || `guest:${makeId('contact')}`,
    customerName: user?.role === 'customer' ? user.name : contact.name || 'Guest customer',
    customerEmail: user?.role === 'customer' ? user.identifier : contact.email || '',
  };
}

export function MessagingProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState(() => readMessagingState());

  useEffect(() => {
    try {
      localStorage.setItem(MESSAGING_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore browser storage errors in the demo workflow.
    }
  }, [state]);

  const startVendorConversation = useCallback((product) => {
    if (user?.role !== 'customer' || !user.identifier || !product?.id || !product?.vendorId) return null;
    const customerId = String(user.identifier).toLowerCase();
    const existing = state.vendorConversations.find((conversation) => (
      conversation.customerId === customerId
      && conversation.vendorId === product.vendorId
      && conversation.productId === product.id
    ));
    if (existing) return existing.id;

    const id = makeId('vendor-chat');
    const createdAt = new Date().toISOString();
    const conversation = {
      id,
      customerId,
      customerName: user.name || 'Customer',
      vendorId: product.vendorId,
      vendorName: product.vendorName || 'Sanjeevani partner vendor',
      productId: product.id,
      productName: product.name,
      productImage: product.image || '',
      status: 'Open',
      vendorAvailable: false,
      messages: [{
        id: makeId('message'),
        senderRole: 'system',
        senderName: 'Sanjeevani',
        text: `Conversation opened about ${product.name}. Use this chat for product availability, order, and storefront questions only; it is not for medical advice. The vendor is not currently shown as online, so you can leave a message here.`,
        createdAt,
      }],
      unreadByCustomer: false,
      unreadByVendor: true,
      createdAt,
      updatedAt: createdAt,
    };
    setState((current) => ({
      ...current,
      vendorConversations: [conversation, ...current.vendorConversations],
    }));
    return id;
  }, [state.vendorConversations, user]);

  const sendVendorMessage = useCallback((conversationId, text) => {
    const conversation = state.vendorConversations.find((item) => item.id === conversationId);
    const vendorId = user?.role === 'vendor' ? findDemoVendor(user.identifier)?.id : null;
    if (!canAccessVendorConversation(user, conversation, vendorId) || !String(text || '').trim()) return false;
    const senderRole = user.role;
    const message = {
      id: makeId('message'),
      senderRole,
      senderName: user.name || (senderRole === 'vendor' ? conversation.vendorName : conversation.customerName),
      text: String(text).trim(),
      createdAt: new Date().toISOString(),
    };
    const updates = senderRole === 'vendor'
      ? { unreadByCustomer: true, unreadByVendor: false }
      : { unreadByCustomer: false, unreadByVendor: true };
    setState((current) => appendConversationMessage(current, 'vendorConversations', conversationId, message, updates));
    return true;
  }, [state.vendorConversations, user]);

  const markVendorConversationRead = useCallback((conversationId) => {
    const conversation = state.vendorConversations.find((item) => item.id === conversationId);
    const vendorId = user?.role === 'vendor' ? findDemoVendor(user.identifier)?.id : null;
    if (!canAccessVendorConversation(user, conversation, vendorId)) return;
    const unreadKey = user.role === 'vendor' ? 'unreadByVendor' : 'unreadByCustomer';
    setState((current) => {
      if (!current.vendorConversations.some((item) => item.id === conversationId && item[unreadKey])) return current;
      return {
        ...current,
        vendorConversations: current.vendorConversations.map((item) => (
          item.id === conversationId ? { ...item, [unreadKey]: false } : item
        )),
      };
    });
  }, [state.vendorConversations, user]);

  const createSupportConversation = useCallback(({ category = 'General enquiry', relatedReference = '', firstMessage, contact = {}, escalatedFrom = '' }) => {
    const identity = getCustomerIdentity(user, contact);
    const initialText = String(firstMessage || '').trim();
    if (!initialText) return null;
    const id = makeId('support');
    const createdAt = new Date().toISOString();
    const conversation = {
      id,
      ...identity,
      category,
      relatedReference,
      contact: { ...contact },
      escalatedFrom,
      status: 'Open',
      messages: [{
        id: makeId('message'),
        senderRole: 'customer',
        senderName: identity.customerName,
        text: initialText,
        createdAt,
      }],
      unreadByCustomer: false,
      unreadByAdmin: true,
      createdAt,
      updatedAt: createdAt,
    };
    setState((current) => ({
      ...current,
      supportConversations: [conversation, ...current.supportConversations],
    }));
    return id;
  }, [user]);

  const sendSupportMessage = useCallback((conversationId, text) => {
    const conversation = state.supportConversations.find((item) => item.id === conversationId);
    if (!canAccessSupportConversation(user, conversation) || !String(text || '').trim()) return false;
    const senderRole = user.role;
    const message = {
      id: makeId('message'),
      senderRole,
      senderName: user.name || (senderRole === 'admin' ? 'Sanjeevani Support' : conversation.customerName),
      text: String(text).trim(),
      createdAt: new Date().toISOString(),
    };
    const updates = senderRole === 'admin'
      ? { unreadByCustomer: true, unreadByAdmin: false }
      : { unreadByCustomer: false, unreadByAdmin: true, status: 'Open' };
    setState((current) => appendConversationMessage(current, 'supportConversations', conversationId, message, updates));
    return true;
  }, [state.supportConversations, user]);

  const markSupportConversationRead = useCallback((conversationId) => {
    const conversation = state.supportConversations.find((item) => item.id === conversationId);
    if (!canAccessSupportConversation(user, conversation)) return;
    const unreadKey = user.role === 'admin' ? 'unreadByAdmin' : 'unreadByCustomer';
    setState((current) => {
      if (!current.supportConversations.some((item) => item.id === conversationId && item[unreadKey])) return current;
      return {
        ...current,
        supportConversations: current.supportConversations.map((item) => (
          item.id === conversationId ? { ...item, [unreadKey]: false } : item
        )),
      };
    });
  }, [state.supportConversations, user]);

  const updateSupportStatus = useCallback((conversationId, status) => {
    if (user?.role !== 'admin' || !['Open', 'In Progress', 'Resolved'].includes(status)) return false;
    setState((current) => ({
      ...current,
      supportConversations: current.supportConversations.map((item) => (
        item.id === conversationId ? { ...item, status, updatedAt: new Date().toISOString() } : item
      )),
    }));
    return true;
  }, [user]);

  const escalateVendorConversation = useCallback((conversationId) => {
    const conversation = state.vendorConversations.find((item) => item.id === conversationId);
    if (user?.role !== 'customer' || !canAccessVendorConversation(user, conversation, null)) return null;
    return createSupportConversation({
      category: 'Vendor conversation escalation',
      relatedReference: conversation.productName,
      firstMessage: `I need Sanjeevani Support to help with my conversation about ${conversation.productName} with ${conversation.vendorName}. I am escalating the issue for platform support.`,
      escalatedFrom: conversation.id,
    });
  }, [createSupportConversation, state.vendorConversations, user]);

  return (
    <MessagingContext.Provider value={{
      vendorConversations: state.vendorConversations,
      supportConversations: state.supportConversations,
      startVendorConversation,
      sendVendorMessage,
      markVendorConversationRead,
      createSupportConversation,
      sendSupportMessage,
      markSupportConversationRead,
      updateSupportStatus,
      escalateVendorConversation,
    }}>
      {children}
    </MessagingContext.Provider>
  );
}