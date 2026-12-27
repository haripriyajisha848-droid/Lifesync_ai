import { CalendarDays, Mail, MessageCircle, Send, StickyNote } from "lucide-react";
import type { PlatformType } from "../types/inbox";
import { PLATFORM_STYLES } from "../utils/format";

export function PlatformIcon({
  platform,
  className = "h-4 w-4",
}: {
  platform: PlatformType;
  className?: string;
}) {
  switch (platform) {
    case "gmail":
      return <Mail className={className} />;
    case "whatsapp":
      return <MessageCircle className={className} />;
    case "calendar":
      return <CalendarDays className={className} />;
    case "telegram":
      return <Send className={className} />;
    case "notes":
      return <StickyNote className={className} />;
  }
}

export function SourceBadge({
  platform,
  compact = false,
}: {
  platform: PlatformType;
  compact?: boolean;
}) {
  const style = PLATFORM_STYLES[platform];
  if (compact) {
    return (
      <span
        title={style.label}
        className={`inline-flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white dark:ring-[#0f1623] ${style.bg} ${style.text}`}
      >
        <PlatformIcon platform={platform} className="h-3 w-3" />
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${style.bg} ${style.text} ${style.ring}`}
    >
      <PlatformIcon platform={platform} className="h-3 w-3" />
      {style.label}
    </span>
  );
}

export function HighlightText({ text, query }: { text: string; query?: string }) {
  const trimmed = query?.trim();
  if (!trimmed) return <>{text}</>;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={i}
            className="rounded bg-indigo-500/25 px-0.5 text-inherit dark:bg-indigo-400/30"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
