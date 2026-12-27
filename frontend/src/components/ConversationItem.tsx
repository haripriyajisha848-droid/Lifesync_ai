import { Pin, Star } from "lucide-react";
import type { ConversationSummary } from "../types/inbox";
import { avatarColorClass, formatRelativeTime, getInitials } from "../utils/format";
import { HighlightText, SourceBadge } from "./SourceBadge";

interface ConversationItemProps {
  conversation: ConversationSummary;
  selected: boolean;
  searchQuery?: string;
  matchedIn?: string[];
  onSelect: () => void;
}

export function ConversationItem({
  conversation,
  selected,
  searchQuery,
  matchedIn,
  onSelect,
}: ConversationItemProps) {
  const isUnread = conversation.unread_count > 0;
  const avatarSeed = conversation.participants[0]?.name || conversation.title;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group relative flex w-full items-start gap-3 border-b border-slate-100 px-3.5 py-3 text-left transition dark:border-slate-800/50 ${
        selected
          ? "bg-indigo-50/90 dark:bg-indigo-500/12"
          : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
      }`}
    >
      {selected && (
        <span className="absolute inset-y-0 left-0 w-[3px] bg-indigo-600 dark:bg-indigo-400" />
      )}

      {/* Avatar + platform corner badge */}
      <div className="relative mt-0.5 shrink-0">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold ${avatarColorClass(
            avatarSeed
          )}`}
        >
          {getInitials(avatarSeed)}
        </div>
        <div className="absolute -bottom-1 -right-1">
          <SourceBadge platform={conversation.platform} compact />
        </div>
      </div>

      {/* Main content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h4
            className={`truncate text-[13px] leading-snug ${
              isUnread
                ? "font-semibold text-slate-900 dark:text-white"
                : "font-medium text-slate-800 dark:text-slate-200"
            }`}
          >
            <HighlightText text={conversation.title} query={searchQuery} />
          </h4>
          <span
            className={`shrink-0 text-[10px] tabular-nums ${
              isUnread
                ? "font-semibold text-indigo-600 dark:text-indigo-400"
                : "text-slate-400 dark:text-slate-500"
            }`}
          >
            {formatRelativeTime(conversation.last_message_at)}
          </span>
        </div>

        <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
          <HighlightText text={conversation.snippet} query={searchQuery} />
        </p>

        {/* Bottom meta row */}
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1">
            {conversation.labels.slice(0, 2).map((lbl) => (
              <span
                key={lbl.id}
                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800/80 dark:text-slate-300"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: lbl.color }}
                />
                {lbl.name}
              </span>
            ))}
            {conversation.labels.length > 2 && (
              <span className="text-[10px] text-slate-400">+{conversation.labels.length - 2}</span>
            )}
            {matchedIn && matchedIn.length > 0 && (
              <span className="rounded bg-indigo-500/12 px-1.5 py-0.5 text-[9px] font-medium text-indigo-600 dark:text-indigo-300">
                matched {matchedIn.join(", ")}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {conversation.is_pinned && (
              <Pin className="h-3 w-3 text-slate-400 dark:text-slate-500" />
            )}
            {conversation.is_starred && (
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            )}
            {isUnread && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-semibold leading-none text-white tabular-nums">
                {conversation.unread_count}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
