import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConversationPanel from '../../components/messaging/ConversationPanel.jsx';
import { useAuth } from '../../context/authStore.js';
import { useMessaging } from '../../context/messagingStore.js';

const SUPPORT_CATEGORIES = [
  'Account issue',
  'Order or delivery',
  'Payment',
  'Rental',
  'Prescription upload / order status',
  'General platform enquiry',
];

export default function CustomerSupportPage() {
  const { user } = useAuth();
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { supportConversations, createSupportConversation, sendSupportMessage, markSupportConversationRead } = useMessaging();
  const [newRequestOpen, setNewRequestOpen] = useState(false);
  const customerId = String(user?.identifier || '').toLowerCase();
  const conversations = supportConversations.filter((item) => item.customerId === customerId);
  const selected = conversations.find((item) => item.id === conversationId) || conversations[0] || null;

  useEffect(() => {
    if (!conversationId && selected) navigate(`/account/support/${encodeURIComponent(selected.id)}`, { replace: true });
  }, [conversationId, navigate, selected]);

  useEffect(() => {
    if (selected) markSupportConversationRead(selected.id);
  }, [markSupportConversationRead, selected]);

  const handleNewRequest = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const category = String(form.get('category') || 'General platform enquiry');
    const firstMessage = String(form.get('message') || '').trim();
    const relatedReference = String(form.get('reference') || '').trim();
    const id = createSupportConversation({ category, relatedReference, firstMessage });
    if (id) {
      setNewRequestOpen(false);
      navigate(`/account/support/${encodeURIComponent(id)}`);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1A56DB]">Platform help</p>
          <h1 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold text-slate-900">Sanjeevani Support</h1>
          <p className="mt-1 text-xs text-slate-500">For account, orders, payments, delivery, rentals, and platform assistance.</p>
        </div>
        <button type="button" onClick={() => setNewRequestOpen((open) => !open)} className="rounded-xl bg-[#1A56DB] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700">
          {newRequestOpen ? 'Close form' : 'Start a support chat'}
        </button>
      </header>

      {newRequestOpen && (
        <form onSubmit={handleNewRequest} className="grid gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 sm:grid-cols-[220px_minmax(0,1fr)_auto] sm:items-end">
          <label className="text-xs font-bold text-slate-700">Issue category
            <select name="category" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal">
              {SUPPORT_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
            <label className="text-xs font-bold text-slate-700">How can we help?
              <input name="message" required maxLength={2000} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal" placeholder="Describe your platform issue" />
            </label>
            <label className="text-xs font-bold text-slate-700">Related order / rental (optional)
              <input name="reference" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal" placeholder="e.g. ORD-2026-8412" />
            </label>
          </div>
          <button type="submit" className="h-10 rounded-lg bg-[#1A56DB] px-4 text-xs font-bold text-white">Create chat</button>
        </form>
      )}

      <div className="grid gap-4 lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <h2 className="border-b border-slate-100 px-4 py-3 text-xs font-extrabold text-slate-800 dark:border-slate-800 dark:text-white">Support conversations</h2>
          {conversations.length ? conversations.map((item) => (
            <Link key={item.id} to={`/account/support/${encodeURIComponent(item.id)}`} className={`block border-b border-slate-100 px-4 py-3 transition last:border-0 dark:border-slate-800 ${selected?.id === item.id ? 'bg-blue-50 dark:bg-blue-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'}`}>
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">{item.category}</span>
                {item.unreadByCustomer && <span className="h-2 w-2 shrink-0 rounded-full bg-[#1A56DB]" aria-label="Unread" />}
              </span>
              <span className="mt-1 block text-[10px] text-slate-500">{item.status}{item.relatedReference ? ` · ${item.relatedReference}` : ''}</span>
            </Link>
          )) : <p className="px-4 py-5 text-xs leading-5 text-slate-500">No support conversations yet. Start a chat if you need help with the Sanjeevani platform.</p>}
        </aside>
        <ConversationPanel
          conversation={selected}
          viewerRole="customer"
          title={selected?.category}
          subtitle={selected ? `${selected.status}${selected.relatedReference ? ` · ${selected.relatedReference}` : ''}` : undefined}
          onSend={(text) => selected && sendSupportMessage(selected.id, text)}
          emptyTitle="Chat with Sanjeevani Support"
          emptyText="Start a platform support chat for account, order, payment, delivery, rental, or prescription-process questions. This demo stores messages in this browser."
        />
      </div>
      <p className="text-[10px] text-slate-500">Demo support messages are saved in this browser and are not sent to a live support team.</p>
    </div>
  );
}