import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConversationPanel from '../../components/messaging/ConversationPanel.jsx';
import { useAuth } from '../../context/authStore.js';
import { useMessaging } from '../../context/messagingStore.js';

export default function CustomerMessagesPage() {
  const { user } = useAuth();
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const {
    vendorConversations,
    sendVendorMessage,
    markVendorConversationRead,
    escalateVendorConversation,
  } = useMessaging();
  const customerId = String(user?.identifier || '').toLowerCase();
  const conversations = vendorConversations.filter((item) => item.customerId === customerId);
  const selected = conversations.find((item) => item.id === conversationId) || conversations[0] || null;

  useEffect(() => {
    if (!conversationId && selected) navigate(`/account/messages/${encodeURIComponent(selected.id)}`, { replace: true });
  }, [conversationId, navigate, selected]);

  useEffect(() => {
    if (selected) markVendorConversationRead(selected.id);
  }, [markVendorConversationRead, selected]);

  const handleEscalation = () => {
    if (!selected) return;
    const supportId = escalateVendorConversation(selected.id);
    if (supportId) navigate(`/account/support/${encodeURIComponent(supportId)}`);
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1A56DB]">Product conversations</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold text-slate-900">Messages</h1>
        <p className="mt-1 text-xs text-slate-500">Chat privately with the vendor listed on each product.</p>
      </header>
      <div className="grid gap-4 lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <h2 className="border-b border-slate-100 px-4 py-3 text-xs font-extrabold text-slate-800 dark:border-slate-800 dark:text-white">Vendor chats</h2>
          {conversations.length ? conversations.map((item) => (
            <Link
              key={item.id}
              to={`/account/messages/${encodeURIComponent(item.id)}`}
              className={`block border-b border-slate-100 px-4 py-3 transition last:border-0 dark:border-slate-800 ${selected?.id === item.id ? 'bg-blue-50 dark:bg-blue-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'}`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">{item.vendorName}</span>
                {item.unreadByCustomer && <span className="h-2 w-2 shrink-0 rounded-full bg-[#1A56DB]" aria-label="Unread" />}
              </span>
              <span className="mt-1 block truncate text-[10px] text-slate-500">{item.productName}</span>
              <span className="mt-1 flex items-center justify-between gap-2 text-[9px] text-slate-400">
                <span className="truncate">{item.messages.at(-1)?.text || 'No messages'}</span>
                <time dateTime={item.updatedAt}>{new Date(item.updatedAt).toLocaleTimeString('en-NP', { hour: '2-digit', minute: '2-digit' })}</time>
              </span>
            </Link>
          )) : (
            <p className="px-4 py-5 text-xs leading-5 text-slate-500">You have no vendor conversations yet. Open a product and choose Chat Now to start one.</p>
          )}
        </aside>
        <div className="space-y-3">
          {selected && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[11px] text-amber-900">
              <p><span className="font-bold">Vendor availability:</span> The vendor is not currently shown as online; you can leave a message about availability or orders. This chat is not for medical advice.</p>
              <button type="button" onClick={handleEscalation} className="font-bold text-[#1A56DB] underline underline-offset-2">Escalate to Sanjeevani Support</button>
            </div>
          )}
          <ConversationPanel
            conversation={selected}
            viewerRole="customer"
            title={selected?.vendorName}
            subtitle={selected ? `About ${selected.productName}` : undefined}
            onSend={(text) => selected && sendVendorMessage(selected.id, text)}
            emptyTitle="Start a product conversation"
            emptyText="Use Chat Now on a product detail page to contact its listed vendor."
          />
        </div>
      </div>
    </div>
  );
}