import { CalendarDays, CheckSquare, Clock, CornerUpRight, MapPin, Paperclip, Square, Users } from "lucide-react";
import type { ConversationKind, Message, PlatformType } from "../types/inbox";
import { avatarColorClass, formatFullTimestamp, getInitials } from "../utils/format";
import { HighlightText } from "./SourceBadge";

interface MessageBubbleProps {
  message: Message;
  kind: ConversationKind;
  platform: PlatformType;
  searchQuery?: string;
}

export function MessageBubble({ message, kind, platform, searchQuery }: MessageBubbleProps) {
  const isOutbound = message.direction === "outbound";
  const attachments = Array.isArray(message.metadata?.attachments)
    ? (message.metadata.attachments as { name: string; size?: string }[])
    : [];
  const toList = Array.isArray(message.metadata?.to)
    ? (message.metadata.to as string[])
    : [];
  const isForwarded = Boolean(message.metadata?.forwarded);
  const eventCard = (message.metadata?.event_card ?? null) as {
    title?: string;
    date_label?: string;
    time_label?: string;
    location?: string;
    status?: string;
    organizer?: string;
  } | null;

  // Calendar event card view
  if (kind === "event" && eventCard) {
    return (
      <article className="overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm dark:border-sky-500/25 dark:bg-[#131c2e]">
        <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-5 py-3 dark:border-sky-500/15 dark:bg-sky-500/10">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-300">
            <CalendarDays className="h-4 w-4" />
            Calendar Event
          </div>
          {eventCard.status && (
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-200 dark:ring-sky-500/30">
              {eventCard.status}
            </span>
          )}
        </div>
        <div className="space-y-3 p-5">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            <HighlightText text={eventCard.title || message.subject || "Event"} query={searchQuery} />
          </h3>
          <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-2 dark:text-slate-300">
            {eventCard.date_label && (
              <div className="flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-sky-500" />
                <span>{eventCard.date_label}</span>
              </div>
            )}
            {eventCard.time_label && (
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-sky-500" />
                <span>{eventCard.time_label}</span>
              </div>
            )}
            {eventCard.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-sky-500" />
                <span>{eventCard.location}</span>
              </div>
            )}
            {eventCard.organizer && (
              <div className="flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-sky-500" />
                <span>Organizer: {eventCard.organizer}</span>
              </div>
            )}
          </div>
          <div className="border-t border-slate-100 pt-3 text-[13px] leading-relaxed whitespace-pre-wrap text-slate-700 dark:border-slate-800 dark:text-slate-300">
            <HighlightText text={message.body} query={searchQuery} />
          </div>
        </div>
      </article>
    );
  }

  // Email card layout
  if (kind === "email") {
    return (
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#131c2e]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold ${avatarColorClass(
                message.sender_name
              )}`}
            >
              {getInitials(message.sender_name)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
                  {message.sender_name}
                </span>
                {isOutbound && (
                  <span className="rounded bg-indigo-500/12 px-1.5 py-0.5 text-[10px] font-medium text-indigo-600 dark:text-indigo-300">
                    Sent
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {message.sender_handle}
                {toList.length > 0 && ` → ${toList.slice(0, 2).join(", ")}${toList.length > 2 ? ` +${toList.length - 2}` : ""}`}
              </div>
            </div>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {formatFullTimestamp(message.sent_at)}
          </span>
        </div>
        <div className="px-5 py-4 text-[13px] leading-relaxed whitespace-pre-wrap text-slate-700 dark:text-slate-200">
          <HighlightText text={message.body} query={searchQuery} />
        </div>
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800/80 dark:bg-slate-900/50">
            {attachments.map((att, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Paperclip className="h-3 w-3 text-slate-400" />
                {att.name}
                {att.size && <span className="text-slate-400">({att.size})</span>}
              </span>
            ))}
          </div>
        )}
      </article>
    );
  }

  // Note document card layout (supports [x] / [ ] checklist lines!)
  if (kind === "note") {
    const lines = message.body.split("\n");
    return (
      <article className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5 dark:border-amber-500/20 dark:bg-[#161c26]">
        <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span className="font-medium text-amber-700 dark:text-amber-300">{message.sender_name}</span>
          <span>{formatFullTimestamp(message.sent_at)}</span>
        </div>
        <div className="space-y-1.5 text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
          {lines.map((line, i) => {
            const checked = /^\[x\]\s+/i.test(line);
            const unchecked = /^\[\s\]\s+/.test(line);
            if (checked || unchecked) {
              const content = line.replace(/^\[[x ]\]\s+/i, "");
              return (
                <div key={i} className="flex items-start gap-2">
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <span className={checked ? "text-slate-500 line-through dark:text-slate-400" : ""}>
                    <HighlightText text={content} query={searchQuery} />
                  </span>
                </div>
              );
            }
            if (!line.trim()) return <div key={i} className="h-2" />;
            return (
              <p key={i}>
                <HighlightText text={line} query={searchQuery} />
              </p>
            );
          })}
        </div>
      </article>
    );
  }

  // Chat bubble (WhatsApp / Telegram)
  return (
    <div className={`flex ${isOutbound ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[82%] rounded-2xl px-4 py-2.5 shadow-sm ${
          isOutbound
            ? "rounded-br-md bg-indigo-600 text-white"
            : "rounded-bl-md border border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-[#151e30] dark:text-slate-100"
        }`}
      >
        {!isOutbound && (
          <div className="mb-1 flex items-center gap-2 text-[11px]">
            <span
              className={`font-semibold ${
                platform === "whatsapp"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-blue-600 dark:text-blue-400"
              }`}
            >
              {message.sender_name}
            </span>
            {isForwarded && (
              <span className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-medium italic text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <CornerUpRight className="h-2.5 w-2.5" />
                Forwarded
              </span>
            )}
          </div>
        )}
        <p className="text-[13px] leading-relaxed whitespace-pre-wrap">
          <HighlightText text={message.body} query={searchQuery} />
        </p>
        <div
          className={`mt-1 text-right text-[10px] ${
            isOutbound ? "text-indigo-200" : "text-slate-400 dark:text-slate-500"
          }`}
        >
          {new Date(message.sent_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          {" · "}
          {new Date(message.sent_at).toLocaleDateString([], {
            day: "numeric",
            month: "short",
          })}
        </div>
      </div>
    </div>
  );
}
