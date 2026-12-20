import { useEffect } from 'react';
import { useAuth } from '../../context/authStore.js';
import { useMessaging } from '../../context/messagingStore.js';
import { findDemoVendor } from '../../data/prescriptionVendors.js';
import ConversationPanel from '../../components/messaging/ConversationPanel.jsx';
import { Link, useNavigate, useParams } from 'react-router-dom';

export default function VendorMessagesPage() {
  const { user } = useAuth();
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const vendor = findDemoVendor(user?.identifier);
  const { vendorConversations, sendVendorMessage, markVendorConversationRead } = useMessaging();
  const conversations = vendor ? vendorConversations.filter((item) => item.vendorId === vendor.id) : [];
  const selected = conversations.find((item) => item.id === conversationId) || conversations[0] || null;

  useEffect(() => {
    if (!conversationId && selected) navigate(`/vendor/messages/${encodeURIComponent(selected.id)}`, { replace: true });
  }, [conversationId, navigate, selected]);

  useEffect(() => {
    if (selected) markVendorConversationRead(selected.id);
  }, [markVendorConversationRead, selected]);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1A56DB]">Customer conversations</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold text-slate-900 dark:text-white">Messages</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Respond to customer questions about your products.</p>
      </header>
      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <h2 className="border-b border-slate-100 px-4 py-3 text-xs font-extrabold text-slate-800 dark:border-slate-800 dark:text-white">Inbox</h2>
          {conversations.length ? conversations.map((item) => (
            <Link key={item.id} to={`/vendor/messages/${encodeURIComponent(item.id)}`} className={`block border-b border-slate-100 px-4 py-3 transition last:border-0 dark:border-slate-800 ${selected?.id === item.id ? 'bg-blue-50 dark:bg-blue-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'}`}>
              <span className="flex items-center justify-between gap-2"><span className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">{item.customerName}</span>{item.unreadByVendor && <span className="h-2 w-2 rounded-full bg-[#1A56DB]" aria-label="Unread" />}</span>
              <span className="mt-1 block truncate text-[10px] text-slate-500">{item.productName}</span>
              <span className="mt-1 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                <span className="truncate">{item.messages.at(-1)?.text || 'No messages'}</span>
                <time dateTime={item.updatedAt}>{new Date(item.updatedAt).toLocaleTimeString('en-NP', { hour: '2-digit', minute: '2-digit' })}</time>
              </span>
            </Link>
          )) : <p className="px-4 py-5 text-xs leading-5 text-slate-500">No customer conversations yet. Product chats from customers will appear here.</p>}
        </aside>
        <ConversationPanel
          conversation={selected}
          viewerRole="vendor"
          title={selected?.customerName}
          subtitle={selected ? `Product: ${selected.productName}` : undefined}
          onSend={(text) => selected && sendVendorMessage(selected.id, text)}
          emptyTitle="Your customer inbox is empty"
          emptyText="Customers can message your store from one of your product detail pages."
        />
      </div>
      <p className="text-[10px] text-slate-500 dark:text-slate-400">{vendor ? `Only conversations assigned to ${vendor.name} are shown.` : 'This vendor account is not mapped to a demo store.'} Demo messages are stored in this browser.</p>
    </div>
  );
}