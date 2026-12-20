import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConversationPanel from '../../components/messaging/ConversationPanel.jsx';
import { useMessaging } from '../../context/messagingStore.js';

const SUPPORT_STATUSES = ['Open', 'In Progress', 'Resolved'];

export default function AdminSupportInboxPage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { supportConversations, sendSupportMessage, markSupportConversationRead, updateSupportStatus } = useMessaging();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');

  const visibleConversations = useMemo(() => supportConversations.filter((conversation) => {
    const searchable = [conversation.customerName, conversation.customerEmail, conversation.category, conversation.relatedReference, conversation.status,
      ...(conversation.messages || []).map((message) => message.text)].join(' ').toLowerCase();
    return searchable.includes(query.trim().toLowerCase()) && (statusFilter === 'All statuses' || conversation.status === statusFilter);
  }), [query, statusFilter, supportConversations]);
  const selected = visibleConversations.find((item) => item.id === conversationId) || visibleConversations[0] || null;

  useEffect(() => {
    if (!conversationId && selected) navigate(`/admin/support/${encodeURIComponent(selected.id)}`, { replace: true });
  }, [conversationId, navigate, selected]);

  useEffect(() => {
    if (selected) markSupportConversationRead(selected.id);
  }, [markSupportConversationRead, selected]);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1A56DB]">Customer experience</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold text-slate-900 dark:text-white">Customer Support Inbox</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Manage platform support conversations. Vendor chats remain private unless a customer escalates.</p>
      </header>
      <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <div className="space-y-2 border-b border-slate-100 p-3 dark:border-slate-800">
            <label className="block text-[10px] font-bold text-slate-500">Search conversations
              <input value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="Customer, issue, order…" />
            </label>
            <label className="block text-[10px] font-bold text-slate-500">Status
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                <option>All statuses</option>{SUPPORT_STATUSES.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
          </div>
          <div className="max-h-[560px] overflow-y-auto">
            {visibleConversations.length ? visibleConversations.map((item) => (
              <Link key={item.id} to={`/admin/support/${encodeURIComponent(item.id)}`} className={`block border-b border-slate-100 px-4 py-3 transition last:border-0 dark:border-slate-800 ${selected?.id === item.id ? 'bg-blue-50 dark:bg-blue-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'}`}>
                <span className="flex items-center justify-between gap-2"><span className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">{item.customerName}</span>{item.unreadByAdmin && <span className="h-2 w-2 rounded-full bg-[#1A56DB]" aria-label="Unread" />}</span>
                <span className="mt-1 block truncate text-[10px] text-slate-500">{item.category}{item.relatedReference ? ` · ${item.relatedReference}` : ''}</span>
                <span className="mt-1 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                  <span className="truncate">{item.messages.at(-1)?.text || 'No messages'}</span>
                  <time dateTime={item.updatedAt}>{new Date(item.updatedAt).toLocaleTimeString('en-NP', { hour: '2-digit', minute: '2-digit' })}</time>
                </span>
              </Link>
            )) : <p className="px-4 py-6 text-xs text-slate-500">{supportConversations.length ? 'No conversations match these filters.' : 'No customer support conversations yet.'}</p>}
          </div>
        </aside>
        <div className="space-y-3">
          {selected && (
            <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
              <div className="min-w-0 text-[11px] text-slate-600 dark:text-slate-300">
                <p className="font-bold text-slate-900 dark:text-white">{selected.customerEmail || 'Guest contact'}</p>
                {selected.contact?.phone && <p className="mt-0.5">{selected.contact.phone}</p>}
                {selected.relatedReference && <p className="mt-0.5">Related reference: {selected.relatedReference}</p>}
              </div>
              <label className="text-[10px] font-bold text-slate-500">Conversation status
                <select value={selected.status} onChange={(event) => updateSupportStatus(selected.id, event.target.value)} className="ml-2 h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                  {SUPPORT_STATUSES.map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
            </div>
          )}
          <ConversationPanel
            conversation={selected}
            viewerRole="admin"
            title={selected?.customerName}
            subtitle={selected ? selected.category : undefined}
            onSend={(text) => selected && sendSupportMessage(selected.id, text)}
            emptyTitle="Support inbox is empty"
            emptyText="Contact form requests and customer platform support chats will appear here. Vendor conversations are not copied into this inbox automatically."
          />
        </div>
      </div>
      <p className="text-[10px] text-slate-500 dark:text-slate-400">Frontend demo inbox only; messages are stored locally in this browser and are not sent to a live support team.</p>
    </div>
  );
}