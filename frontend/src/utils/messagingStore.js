export const MESSAGING_STORAGE_KEY = 'sanjeevani_demo_messages_v1';

export function readMessagingState(storage = globalThis.localStorage) {
  try {
    const saved = storage?.getItem(MESSAGING_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : {};
    return {
      vendorConversations: Array.isArray(parsed.vendorConversations) ? parsed.vendorConversations : [],
      supportConversations: Array.isArray(parsed.supportConversations) ? parsed.supportConversations : [],
    };
  } catch {
    return { vendorConversations: [], supportConversations: [] };
  }
}

export function canAccessVendorConversation(user, conversation, vendorId) {
  if (!user || !conversation) return false;
  if (user.role === 'vendor') return conversation.vendorId === vendorId;
  return user.role === 'customer' && conversation.customerId === String(user.identifier || '').toLowerCase();
}

export function canAccessSupportConversation(user, conversation) {
  if (!user || !conversation) return false;
  if (user.role === 'admin') return true;
  return user.role === 'customer'
    && conversation.customerId === String(user.identifier || '').toLowerCase();
}

export function appendConversationMessage(state, collection, conversationId, message, updates = {}) {
  if (!['vendorConversations', 'supportConversations'].includes(collection)) return state;
  const conversations = state[collection] || [];
  if (!conversations.some((conversation) => conversation.id === conversationId)) return state;
  return {
    ...state,
    [collection]: conversations.map((conversation) => (
      conversation.id === conversationId
        ? {
            ...conversation,
            messages: [...(conversation.messages || []), message],
            updatedAt: message.createdAt,
            ...updates,
          }
        : conversation
    )),
  };
}