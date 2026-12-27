import type { RefObject } from "react";
import { Menu, Search, SearchX, X } from "lucide-react";
import type { ConversationSummary } from "../types/inbox";
import { ConversationItem } from "./ConversationItem";
import { EmptyState } from "./EmptyState";

interface ConversationListProps {
  heading: string;
  subheading?: string;
  conversations: ConversationSummary[];
  selectedId: string | null;
  loading: boolean;
  searchQuery: string;
  quickFilter: "all" | "unread" | "pinned";
  matchedInMap: Record<string, string[]>;
  searchInputRef: RefObject<HTMLInputElement>;
  onSearchChange: (q: string) => void;
  onQuickFilterChange: (filter: "all" | "unread" | "pinned") => void;
  onSelectConversation: (id: string) => void;
  onOpenMobileSidebar: () => void;
}

export function ConversationList({
  heading,
  subheading,
  conversations,
  selectedId,
  loading,
  searchQuery,
  quickFilter,
  matchedInMap,
  searchInputRef,
  onSearchChange,
  onQuickFilterChange,
  onSelectConversation,
  onOpenMobileSidebar,
}: ConversationListProps) {
  const pinned = conversations.filter((c) => c.is_pinned);
  const rest = conversations.filter((c) => !c.is_pinned);
  const showSections = !searchQuery.trim() && pinned.length > 0 && rest.length > 0;

  return (
    <section className="flex h-full w-full flex-col border-r border-slate-200 bg-white md:w-[330px] lg:w-[356px] lg:shrink-0 dark:border-slate-800/80 dark:bg-[#0f1623]">
      {/* Header */}
      <div className="border-b border-slate-200/80 px-3.5 pb-3 pt-3.5 dark:border-slate-800/70">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
              aria-label="Open sources menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                {heading}
              </h2>
              {subheading && (
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {subheading}
                </p>
              )}
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
            {conversations.length}
          </span>
        </div>

        {/* Search box */}
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search across all sources… (/)"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-8 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:border-slate-700/80 dark:bg-[#0b0f17] dark:text-slate-100 dark:focus:border-indigo-500 dark:focus:bg-[#0b0f17]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Quick filter chips */}
        {!searchQuery.trim() && (
          <div className="mt-2.5 flex items-center gap-1.5">
            {(["all", "unread", "pinned"] as const).map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onQuickFilterChange(chip)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize transition ${
                  quickFilter === chip
                    ? "bg-slate-900 text-white dark:bg-indigo-500/25 dark:text-indigo-200"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800/70 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable conversation items */}
      <div className="pane-scroll flex-1 overflow-y-auto">
        {loading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="flex animate-pulse gap-3">
                <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-2.5 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                </div>
              </div>
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-5 w-5" />}
            title={searchQuery.trim() ? "No matching messages" : "Nothing here yet"}
            description={
              searchQuery.trim()
                ? `No conversations matched "${searchQuery.trim()}" across your unified inbox.`
                : "Try another source filter, label, or create a new message / note."
            }
          />
        ) : showSections ? (
          <>
            <div className="bg-slate-50 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:bg-slate-900/60 dark:text-slate-500">
              Pinned · {pinned.length}
            </div>
            {pinned.map((c) => (
              <ConversationItem
                key={c.id}
                conversation={c}
                selected={c.id === selectedId}
                searchQuery={searchQuery}
                matchedIn={matchedInMap[c.id]}
                onSelect={() => onSelectConversation(c.id)}
              />
            ))}
            <div className="bg-slate-50 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:bg-slate-900/60 dark:text-slate-500">
              Recent · {rest.length}
            </div>
            {rest.map((c) => (
              <ConversationItem
                key={c.id}
                conversation={c}
                selected={c.id === selectedId}
                searchQuery={searchQuery}
                matchedIn={matchedInMap[c.id]}
                onSelect={() => onSelectConversation(c.id)}
              />
            ))}
          </>
        ) : (
          conversations.map((c) => (
            <ConversationItem
              key={c.id}
              conversation={c}
              selected={c.id === selectedId}
              searchQuery={searchQuery}
              matchedIn={matchedInMap[c.id]}
              onSelect={() => onSelectConversation(c.id)}
            />
          ))
        )}
      </div>
    </section>
  );
}
