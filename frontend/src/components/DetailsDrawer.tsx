import { Check, Info, Tag, Users, X } from "lucide-react";
import type { ConversationDetail, Label } from "../types/inbox";
import { avatarColorClass, formatFullTimestamp, getInitials } from "../utils/format";
import { SourceBadge } from "./SourceBadge";

interface DetailsDrawerProps {
  conversation: ConversationDetail;
  allLabels: Label[];
  onToggleLabel: (labelId: string) => void;
  onClose: () => void;
}

export function DetailsDrawer({
  conversation,
  allLabels,
  onToggleLabel,
  onClose,
}: DetailsDrawerProps) {
  const assignedIds = new Set(conversation.labels.map((l) => l.id));

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-l border-slate-200 bg-white dark:border-slate-800/80 dark:bg-[#0d131f]">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3.5 dark:border-slate-800/70">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          <Info className="h-3.5 w-3.5" />
          Source Details
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Close details drawer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="pane-scroll flex-1 space-y-5 overflow-y-auto p-4 text-xs">
        {/* Source Identity */}
        <div>
          <SourceBadge platform={conversation.platform} />
          <h4 className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
            {conversation.title}
          </h4>
          {conversation.subtitle && (
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {conversation.subtitle}
            </p>
          )}
        </div>

        {/* Labels */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <Tag className="h-3 w-3" />
            Labels
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allLabels.map((lbl) => {
              const active = assignedIds.has(lbl.id);
              return (
                <button
                  key={lbl.id}
                  type="button"
                  onClick={() => onToggleLabel(lbl.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset transition ${
                    active
                      ? "bg-indigo-500/15 text-indigo-700 ring-indigo-500/40 dark:text-indigo-200"
                      : "bg-slate-50 text-slate-600 ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-700/80 dark:hover:bg-slate-800"
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: lbl.color }}
                  />
                  {lbl.name}
                  {active && <Check className="h-3 w-3" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Participants */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <Users className="h-3 w-3" />
            Participants ({conversation.participants.length})
          </div>
          <ul className="space-y-2">
            {conversation.participants.map((p, idx) => (
              <li key={idx} className="flex items-center gap-2.5">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${avatarColorClass(
                    p.name
                  )}`}
                >
                  {getInitials(p.name)}
                </div>
                <div className="min-w-0">
                  <div className="truncate font-medium text-slate-800 dark:text-slate-200">
                    {p.name}
                  </div>
                  <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {p.handle}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Provenance metadata (prepares Stage 3 & 4) */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Raw Provenance Metadata
          </p>
          <dl className="mt-2 space-y-1.5 text-[11px]">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Thread ID</dt>
              <dd className="truncate font-mono text-[10px] text-slate-700 dark:text-slate-300">
                {conversation.external_thread_id || conversation.id.slice(0, 8)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Type</dt>
              <dd className="capitalize text-slate-700 dark:text-slate-300">
                {conversation.conversation_type}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Messages</dt>
              <dd className="text-slate-700 dark:text-slate-300">{conversation.message_count}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Created</dt>
              <dd className="text-right text-[10px] text-slate-700 dark:text-slate-300">
                {formatFullTimestamp(conversation.created_at)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Origin</dt>
              <dd className="truncate font-mono text-[10px] text-slate-700 dark:text-slate-300">
                {String(conversation.metadata?.origin || "sample_dataset")}
              </dd>
            </div>
          </dl>
          <p className="mt-2.5 border-t border-slate-200 pt-2 text-[10px] leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Stage 1 stores raw source references only. NLP extraction (Stage 3) and evidence
            versioning (Stage 4) attach directly to these message IDs.
          </p>
        </div>
      </div>
    </aside>
  );
}
