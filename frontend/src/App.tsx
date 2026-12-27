import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import { api } from "./api/client";
import { ComposeModal } from "./components/ComposeModal";
import { ConversationList } from "./components/ConversationList";
import { ConversationPreview } from "./components/ConversationPreview";
import { SourceSidebar } from "./components/SourceSidebar";
import type {
  ConversationCreateInput,
  ConversationDetail,
  ConversationSummary,
  ConversationUpdateInput,
  InboxStats,
  InboxView,
  Label,
  PlatformType,
  SourceAccount,
} from "./types/inbox";
import { PLATFORM_STYLES } from "./utils/format";

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [sources, setSources] = useState<SourceAccount[]>([]);
  const [stats, setStats] = useState<InboxStats | null>(null);
  const [labels, setLabels] = useState<Label[]>([]);

  const [activeView, setActiveView] = useState<InboxView>("all");
  const [activeSource, setActiveSource] = useState<PlatformType | null>(null);
  const [activeLabelId, setActiveLabelId] = useState<string | null>(null);
  const [quickFilter, setQuickFilter] = useState<"all" | "unread" | "pinned">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [matchedInMap, setMatchedInMap] = useState<Record<string, string[]>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<ConversationDetail | null>(null);

  const [listLoading, setListLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileShowPreview, setMobileShowPreview] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 2400);
  }, []);

  // Theme class sync
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  // Debounce search query
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(searchQuery.trim()), 200);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const refreshSidebar = useCallback(async () => {
    try {
      const [srcRes, statsRes, lblRes] = await Promise.all([
        api.getSources(),
        api.getStats(),
        api.getLabels(),
      ]);
      setSources(srcRes);
      setStats(statsRes);
      setLabels(lblRes);
      setErrorBanner(null);
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? `Cannot reach backend API: ${err.message}`
          : "Cannot reach backend API on http://localhost:8000"
      );
    }
  }, []);

  const refreshConversations = useCallback(async () => {
    setListLoading(true);
    try {
      if (debouncedQuery) {
        const res = await api.search(debouncedQuery, activeSource);
        setConversations(res.results.map((r) => r.conversation));
        const map: Record<string, string[]> = {};
        for (const r of res.results) {
          map[r.conversation.id] = r.matched_in;
        }
        setMatchedInMap(map);
      } else {
        const effectiveView: InboxView =
          activeView === "archived"
            ? "archived"
            : quickFilter === "unread"
            ? "unread"
            : quickFilter === "pinned"
            ? "pinned"
            : activeView;
        const list = await api.getConversations({
          source: activeSource,
          view: activeSource || activeLabelId ? (quickFilter === "all" ? "all" : effectiveView) : effectiveView,
          labelId: activeLabelId,
        });
        setConversations(list);
        setMatchedInMap({});
      }
      setErrorBanner(null);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Failed to load conversations.");
    } finally {
      setListLoading(false);
    }
  }, [activeLabelId, activeSource, activeView, debouncedQuery, quickFilter]);

  useEffect(() => {
    void refreshSidebar();
  }, [refreshSidebar]);

  useEffect(() => {
    void refreshConversations();
  }, [refreshConversations]);

  // Auto-select first conversation on desktop when list updates
  useEffect(() => {
    if (conversations.length === 0) {
      setSelectedId(null);
      setSelectedDetail(null);
      return;
    }
    if (!selectedId || !conversations.some((c) => c.id === selectedId)) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  // Load selected conversation thread
  useEffect(() => {
    if (!selectedId) {
      setSelectedDetail(null);
      return;
    }
    let cancelled = false;
    setDetailLoading(true);
    api
      .getConversation(selectedId)
      .then((detail) => {
        if (!cancelled) setSelectedDetail(detail);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorBanner(err instanceof Error ? err.message : "Failed to load conversation.");
        }
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const handleUpdateConversation = useCallback(
    async (patch: ConversationUpdateInput) => {
      if (!selectedId) return;
      const updated = await api.updateConversation(selectedId, patch);
      setSelectedDetail(updated);
      await Promise.all([refreshConversations(), refreshSidebar()]);
      if (patch.is_pinned !== undefined) {
        showToast(patch.is_pinned ? "Pinned conversation" : "Unpinned conversation");
      } else if (patch.is_archived !== undefined) {
        showToast(patch.is_archived ? "Moved to Archive" : "Restored to Inbox");
      } else if (patch.mark_read !== undefined) {
        showToast(patch.mark_read ? "Marked as read" : "Marked as unread");
      }
    },
    [refreshConversations, refreshSidebar, selectedId, showToast]
  );

  const handleDeleteConversation = useCallback(async () => {
    if (!selectedId) return;
    await api.deleteConversation(selectedId);
    setSelectedId(null);
    setSelectedDetail(null);
    setMobileShowPreview(false);
    await Promise.all([refreshConversations(), refreshSidebar()]);
    showToast("Conversation deleted");
  }, [refreshConversations, refreshSidebar, selectedId, showToast]);

  const handleSendMessage = useCallback(
    async (body: string) => {
      if (!selectedId) return;
      await api.addMessage(selectedId, { body, direction: "outbound" });
      const refreshed = await api.getConversation(selectedId);
      setSelectedDetail(refreshed);
      await Promise.all([refreshConversations(), refreshSidebar()]);
      showToast("Saved to conversation");
    },
    [refreshConversations, refreshSidebar, selectedId, showToast]
  );

  const handleCreateConversation = useCallback(
    async (payload: ConversationCreateInput) => {
      const created = await api.createConversation(payload);
      setActiveLabelId(null);
      setActiveSource(null);
      setActiveView("all");
      setQuickFilter("all");
      setSearchQuery("");
      setSelectedId(created.id);
      setSelectedDetail(created);
      await Promise.all([refreshConversations(), refreshSidebar()]);
      showToast(`Created in ${created.source_display_name}`);
    },
    [refreshConversations, refreshSidebar, showToast]
  );

  const handleCreateLabel = useCallback(
    async (name: string, color: string) => {
      await api.createLabel(name, color);
      await refreshSidebar();
      showToast(`Created label "${name}"`);
    },
    [refreshSidebar, showToast]
  );

  // Keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key === "Escape") {
        if (showCompose) setShowCompose(false);
        return;
      }
      if (inInput) return;

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        setShowCompose(true);
      } else if (e.key.toLowerCase() === "i") {
        setShowDetails((v) => !v);
      } else if (e.key.toLowerCase() === "j" && conversations.length > 0) {
        const idx = conversations.findIndex((c) => c.id === selectedId);
        const next = conversations[(idx + 1) % conversations.length];
        setSelectedId(next.id);
      } else if (e.key.toLowerCase() === "k" && conversations.length > 0) {
        const idx = conversations.findIndex((c) => c.id === selectedId);
        const prev = conversations[(idx - 1 + conversations.length) % conversations.length];
        setSelectedId(prev.id);
      } else if (e.key.toLowerCase() === "p" && selectedDetail) {
        void handleUpdateConversation({ is_pinned: !selectedDetail.is_pinned });
      } else if (e.key.toLowerCase() === "s" && selectedDetail) {
        void handleUpdateConversation({ is_starred: !selectedDetail.is_starred });
      } else if (e.key.toLowerCase() === "u" && selectedDetail) {
        void handleUpdateConversation({ mark_read: selectedDetail.unread_count > 0 });
      } else if (e.key.toLowerCase() === "e" && selectedDetail) {
        void handleUpdateConversation({ is_archived: !selectedDetail.is_archived });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [conversations, handleUpdateConversation, selectedDetail, selectedId, showCompose]);

  const { heading, subheading } = useMemo(() => {
    if (debouncedQuery) {
      return {
        heading: "Search Results",
        subheading: `Matches for "${debouncedQuery}"`,
      };
    }
    if (activeLabelId) {
      const lbl = labels.find((l) => l.id === activeLabelId);
      return { heading: lbl ? `# ${lbl.name}` : "Label", subheading: "Filtered across all sources" };
    }
    if (activeSource) {
      const src = sources.find((s) => s.platform === activeSource);
      return {
        heading: PLATFORM_STYLES[activeSource].label,
        subheading: src?.account_handle || "Sample dataset",
      };
    }
    const labelsMap: Record<InboxView, { h: string; s: string }> = {
      all: { h: "All Inbox", s: "Gmail · WhatsApp · Calendar · Telegram · Notes" },
      unread: { h: "Unread", s: "Items awaiting review" },
      starred: { h: "Starred", s: "Saved for quick access" },
      pinned: { h: "Pinned", s: "Top-priority threads" },
      archived: { h: "Archived", s: "Hidden from main inbox" },
    };
    return { heading: labelsMap[activeView].h, subheading: labelsMap[activeView].s };
  }, [activeLabelId, activeSource, activeView, debouncedQuery, labels, sources]);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#0b0f17] dark:text-slate-100">
      {errorBanner && (
        <div className="flex items-center gap-2 bg-rose-600 px-4 py-2 text-xs font-medium text-white">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="truncate">{errorBanner}</span>
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop left sidebar */}
        <div className="hidden lg:flex">
          <SourceSidebar
            sources={sources}
            stats={stats}
            labels={labels}
            activeView={activeView}
            activeSource={activeSource}
            activeLabelId={activeLabelId}
            darkMode={darkMode}
            onSelectView={(view) => {
              setActiveView(view);
              setActiveSource(null);
              setActiveLabelId(null);
              setQuickFilter("all");
              setSearchQuery("");
            }}
            onSelectSource={(src) => {
              setActiveSource(src);
              setActiveLabelId(null);
              setActiveView("all");
              setQuickFilter("all");
            }}
            onSelectLabel={(id) => {
              setActiveLabelId(id);
              setActiveSource(null);
              setActiveView("all");
              setQuickFilter("all");
              setSearchQuery("");
            }}
            onCreateLabel={handleCreateLabel}
            onToggleTheme={() => setDarkMode((d) => !d)}
            onOpenCompose={() => setShowCompose(true)}
          />
        </div>

        {/* Mobile sidebar overlay */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/60"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative z-10 flex h-full">
              <SourceSidebar
                sources={sources}
                stats={stats}
                labels={labels}
                activeView={activeView}
                activeSource={activeSource}
                activeLabelId={activeLabelId}
                darkMode={darkMode}
                onSelectView={(view) => {
                  setActiveView(view);
                  setActiveSource(null);
                  setActiveLabelId(null);
                  setQuickFilter("all");
                  setSearchQuery("");
                  setMobileSidebarOpen(false);
                }}
                onSelectSource={(src) => {
                  setActiveSource(src);
                  setActiveLabelId(null);
                  setActiveView("all");
                  setQuickFilter("all");
                  setMobileSidebarOpen(false);
                }}
                onSelectLabel={(id) => {
                  setActiveLabelId(id);
                  setActiveSource(null);
                  setActiveView("all");
                  setQuickFilter("all");
                  setSearchQuery("");
                  setMobileSidebarOpen(false);
                }}
                onCreateLabel={handleCreateLabel}
                onToggleTheme={() => setDarkMode((d) => !d)}
                onOpenCompose={() => {
                  setMobileSidebarOpen(false);
                  setShowCompose(true);
                }}
                onCloseMobile={() => setMobileSidebarOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Middle conversation list */}
        <div
          className={`${
            mobileShowPreview ? "hidden md:flex" : "flex"
          } h-full w-full md:w-auto`}
        >
          <ConversationList
            heading={heading}
            subheading={subheading}
            conversations={conversations}
            selectedId={selectedId}
            loading={listLoading}
            searchQuery={searchQuery}
            quickFilter={quickFilter}
            matchedInMap={matchedInMap}
            searchInputRef={searchInputRef}
            onSearchChange={setSearchQuery}
            onQuickFilterChange={setQuickFilter}
            onSelectConversation={(id) => {
              setSelectedId(id);
              setMobileShowPreview(true);
            }}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        </div>

        {/* Right preview + details drawer */}
        <div
          className={`${
            mobileShowPreview ? "flex" : "hidden md:flex"
          } min-w-0 flex-1`}
        >
          <ConversationPreview
            conversation={selectedDetail}
            loading={detailLoading}
            allLabels={labels}
            showDetails={showDetails}
            searchQuery={debouncedQuery}
            onBackMobile={() => setMobileShowPreview(false)}
            onToggleDetails={() => setShowDetails((v) => !v)}
            onUpdate={handleUpdateConversation}
            onDelete={handleDeleteConversation}
            onSendMessage={handleSendMessage}
          />
        </div>
      </div>

      {showCompose && (
        <ComposeModal
          labels={labels}
          defaultPlatform={activeSource}
          onClose={() => setShowCompose(false)}
          onCreate={handleCreateConversation}
        />
      )}

      {toast && (
        <div className="pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-900">
          {toast}
        </div>
      )}
    </div>
  );
}
