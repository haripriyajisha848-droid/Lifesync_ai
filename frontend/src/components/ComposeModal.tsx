import { useState } from "react";
import { X } from "lucide-react";
import type { ConversationCreateInput, Label, PlatformType } from "../types/inbox";
import { PLATFORM_STYLES } from "../utils/format";
import { PlatformIcon } from "./SourceBadge";

const PLATFORMS: PlatformType[] = ["notes", "whatsapp", "gmail", "calendar", "telegram"];

interface ComposeModalProps {
  labels: Label[];
  defaultPlatform?: PlatformType | null;
  onClose: () => void;
  onCreate: (payload: ConversationCreateInput) => Promise<void>;
}

export function ComposeModal({ labels, defaultPlatform, onClose, onCreate }: ComposeModalProps) {
  const [platform, setPlatform] = useState<PlatformType>(defaultPlatform || "notes");
  const [title, setTitle] = useState("");
  const [senderName, setSenderName] = useState("Haripriya M");
  const [direction, setDirection] = useState<"outbound" | "inbound">("outbound");
  const [body, setBody] = useState("");
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [isPinned, setIsPinned] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleLabel(id: string) {
    setSelectedLabels((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await onCreate({
        platform,
        title: title.trim(),
        sender_name: senderName.trim() || "Haripriya M",
        sender_handle:
          platform === "whatsapp"
            ? "+91 98400 01234"
            : platform === "telegram"
            ? "@lifesync_user"
            : "you@lifesync.local",
        direction,
        body: body.trim(),
        label_ids: selectedLabels,
        is_pinned: isPinned,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save item.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-[#0f1623]">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Create Sample Message or Note
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Stored persistently in the Stage 1 database
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5 text-xs">
          {/* Source picker */}
          <div>
            <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-300">
              Source Platform
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PLATFORMS.map((p) => {
                const style = PLATFORM_STYLES[p];
                const active = platform === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium ring-1 ring-inset transition ${
                      active
                        ? `${style.bg} ${style.text} ${style.ring}`
                        : "border-slate-200 text-slate-600 ring-slate-200 hover:bg-slate-50 dark:text-slate-400 dark:ring-slate-700/80 dark:hover:bg-slate-800"
                    }`}
                  >
                    <PlatformIcon platform={p} className="h-3.5 w-3.5" />
                    {style.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Subject / Title
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Review postponed to Friday 3 PM"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-[#0b0f17] dark:text-white"
            />
          </div>

          {/* Sender + Direction */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Sender Name
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-[#0b0f17] dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Message Type
              </label>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as "outbound" | "inbound")}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-[#0b0f17] dark:text-white"
              >
                <option value="outbound">Sent / Own Note</option>
                <option value="inbound">Received (Unread)</option>
              </select>
            </div>
          </div>

          {/* Body */}
          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Content
            </label>
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message or note content (for checklists in Notes, start lines with [ ] or [x])…"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-[#0b0f17] dark:text-white"
            />
          </div>

          {/* Labels */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {labels.map((lbl) => {
                const active = selectedLabels.includes(lbl.id);
                return (
                  <button
                    key={lbl.id}
                    type="button"
                    onClick={() => toggleLabel(lbl.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset transition ${
                      active
                        ? "bg-indigo-500/15 text-indigo-700 ring-indigo-500/40 dark:text-indigo-200"
                        : "text-slate-500 ring-slate-200 hover:bg-slate-100 dark:text-slate-400 dark:ring-slate-700 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: lbl.color }} />
                    {lbl.name}
                  </button>
                );
              })}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="rounded border-slate-300 accent-indigo-600"
              />
              Pin to top
            </label>
          </div>

          {error && (
            <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-[11px] text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim() || !body.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
