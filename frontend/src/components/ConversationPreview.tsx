import { useEffect, useRef, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Info,
  Mail,
  MailOpen,
  MessageSquare,
  Pin,
  Send,
  Star,
  Trash2,
} from "lucide-react";
import type { ConversationDetail, ConversationUpdateInput, Label } from "../types/inbox";
import { DetailsDrawer } from "./DetailsDrawer";
import { EmptyState } from "./EmptyState";
import { MessageBubble } from "./MessageBubble";
import { SourceBadge } from "./SourceBadge";

interface ConversationPreviewProps {
  conversation: ConversationDetail | null;
  loading: boolean;
  allLabels: Label[];
  showDetails: boolean;
  searchQuery?: string;
  onBackMobile: () => void;
  onToggleDetails: () => void;
  onUpdate: (patch: ConversationUpdateInput) => Promise<void>;
  onDelete: () => Promise<void>;
  onSendMessage: (body: string) => Promise<void>;
}

export function ConversationPreview({
  conversation,
  loading,
  allLabels,
  showDetails,
  searchQuery,
  onBackMobile,
  onToggleDetails,
  onUpdate,
  onDelete,
  onSendMessage,
}: ConversationPreviewProps) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDraft("");
  }, [conversation?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages.length]);

  if (loading) {
    return (
      <main className="flex flex-1 items-center justify-center bg-slate-50 dark:bg-[#0b0f17]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </main>
    );
  }

  if (!conversation) {
    return (
      <main className="hidden flex-1 bg-slate-50 md:flex dark:bg-[#0b0f17]">
        <EmptyState
          icon={<MessageSquare className="h-5 w-5" />}
          title="Select a conversation"
          description="Choose any email, WhatsApp chat, calendar event, Telegram thread, or note to preview its messages and source provenance."
        />
      </main>
    );
  }

  const isUnread = conversation.unread_count > 0;
  const composerPlaceholder =
    conversation.conversation_type === "note"
      ? "Append an update to this note… (Enter to save, Shift+Enter for newline)"
      : conversation.conversation_type === "event"
      ? "Add a follow-up comment to this event…"
      : `Reply in ${conversation.source_display_name}… (stored locally in Stage 1 DB)`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    try {
      await onSendMessage(draft.trim());
      setDraft("");
    } finally {
      setSending(false);
    }
  }

  function handleToggleLabel(labelId: string) {
    if (!conversation) return;
    const current = conversation.labels.map((l) => l.id);
    const next = current.includes(labelId)
      ? current.filter((id) => id !== labelId)
      : [...current, labelId];
    void onUpdate({ label_ids: next });
  }

  return (
    <div className="flex min-w-0 flex-1 bg-slate-50 dark:bg-[#0b0f17]">
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Thread header */}
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800/80 dark:bg-[#0f1623]">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBackMobile}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 md:hidden dark:hover:bg-slate-800"
              aria-label="Back to conversation list"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {conversation.title}
                </h1>
                <SourceBadge platform={conversation.platform} />
              </div>
              <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                {conversation.subtitle || `${conversation.participants.length} participant(s)`}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => void onUpdate({ mark_read: isUnread })}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              title={isUnread ? "Mark as read (U)" : "Mark as unread (U)"}
            >
              {isUnread ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => void onUpdate({ is_pinned: !conversation.is_pinned })}
              className={`rounded-lg p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                conversation.is_pinned
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
              title={conversation.is_pinned ? "Unpin (P)" : "Pin (P)"}
            >
              <Pin className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void onUpdate({ is_starred: !conversation.is_starred })}
              className={`rounded-lg p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                conversation.is_starred
                  ? "text-amber-500"
                  : "text-slate-500 dark:text-slate-400"
              }`}
              title={conversation.is_starred ? "Unstar (S)" : "Star (S)"}
            >
              <Star className={`h-4 w-4 ${conversation.is_starred ? "fill-amber-400" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => void onUpdate({ is_archived: !conversation.is_archived })}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              title={conversation.is_archived ? "Unarchive (E)" : "Archive (E)"}
            >
              {conversation.is_archived ? (
                <ArchiveRestore className="h-4 w-4" />
              ) : (
                <Archive className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Delete this conversation and its messages?")) {
                  void onDelete();
                }
              }}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
              title="Delete conversation"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />
            <button
              type="button"
              onClick={onToggleDetails}
              className={`rounded-lg p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                showDetails
                  ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-300"
                  : "text-slate-500 dark:text-slate-400"
              }`}
              title="Toggle source details (I)"
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Labels bar if assigned */}
        {conversation.labels.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200/60 bg-white/70 px-5 py-2 dark:border-slate-800/60 dark:bg-[#0f1623]/60">
            {conversation.labels.map((lbl) => (
              <span
                key={lbl.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: lbl.color }} />
                {lbl.name}
              </span>
            ))}
          </div>
        )}

        {/* Messages stream */}
        <div className="pane-scroll flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-4">
            {conversation.messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                kind={conversation.conversation_type}
                platform={conversation.platform}
                searchQuery={searchQuery}
              />
            ))}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Persistent Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200 bg-white px-4 py-3 sm:px-6 dark:border-slate-800/80 dark:bg-[#0f1623]"
        >
          <div className="mx-auto flex max-w-3xl items-end gap-2">
            <textarea
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmit(e);
                }
              }}
              placeholder={composerPlaceholder}
              className="max-h-36 min-h-[42px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:border-slate-700/80 dark:bg-[#0b0f17] dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" />
              Save
            </button>
          </div>
        </form>
      </main>

      {showDetails && (
        <div className="hidden xl:flex">
          <DetailsDrawer
            conversation={conversation}
            allLabels={allLabels}
            onToggleLabel={handleToggleLabel}
            onClose={onToggleDetails}
          />
        </div>
      )}
    </div>
  );
}
