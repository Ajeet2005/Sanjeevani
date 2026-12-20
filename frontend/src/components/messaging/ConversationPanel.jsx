import { useState } from 'react';

function formatMessageTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('en-NP', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function ConversationPanel({
  conversation,
  viewerRole,
  onSend,
  title,
  subtitle,
  placeholder = 'Write a message…',
  headerActions,
  emptyTitle = 'Choose a conversation',
  emptyText = 'Select a conversation to view messages.',
}) {
  const [message, setMessage] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || !conversation) return;
    if (onSend(text)) setMessage('');
  };

  if (!conversation) {
    return (
      <section className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center dark:border-slate-700 dark:bg-slate-900">
        <h2 className="font-[var(--font-heading)] text-base font-extrabold text-slate-900 dark:text-white">{emptyTitle}</h2>
        <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">{emptyText}</p>
      </section>
    );
  }

  return (
    <section className="flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:px-5">
        <div className="min-w-0">
          <h2 className="truncate font-[var(--font-heading)] text-sm font-extrabold text-slate-900 dark:text-white">{title || conversation.productName || conversation.customerName}</h2>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{subtitle || conversation.category || conversation.vendorName || 'Conversation'}</p>
        </div>
        {headerActions}
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 px-4 py-4 dark:bg-slate-950/40 sm:px-5" aria-live="polite" aria-label="Message history">
        {(conversation.messages || []).map((entry) => {
          const mine = entry.senderRole === viewerRole;
          const system = entry.senderRole === 'system';
          return (
            <div key={entry.id} className={`flex ${system ? 'justify-center' : mine ? 'justify-end' : 'justify-start'}`}>
              <article className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${system
                ? 'border border-blue-100 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-100'
                : mine
                  ? 'rounded-br-md bg-[#1A56DB] text-white'
                  : 'rounded-bl-md border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
              }`}>
                <p className="mb-1 text-[9px] font-bold opacity-75">{system ? 'Sanjeevani' : entry.senderName}</p>
                <p className="whitespace-pre-wrap break-words text-xs leading-5">{entry.text}</p>
                <time dateTime={entry.createdAt} className="mt-1 block text-right text-[9px] opacity-70">{formatMessageTime(entry.createdAt)}</time>
              </article>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t border-slate-100 p-3 dark:border-slate-800 sm:p-4">
        <label className="sr-only" htmlFor={`message-${conversation.id}`}>Message</label>
        <textarea
          id={`message-${conversation.id}`}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={2}
          maxLength={2000}
          placeholder={placeholder}
          className="min-h-11 flex-1 resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-blue-900"
        />
        <button type="submit" disabled={!message.trim()} className="min-h-11 rounded-xl bg-[#1A56DB] px-4 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
          Send
        </button>
      </form>
    </section>
  );
}