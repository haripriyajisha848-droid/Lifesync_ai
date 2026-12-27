import type { PlatformType } from "../types/inbox";

export interface PlatformStyle {
  label: string;
  bg: string;
  text: string;
  ring: string;
  dot: string;
  accentHex: string;
}

export const PLATFORM_STYLES: Record<PlatformType, PlatformStyle> = {
  gmail: {
    label: "Gmail",
    bg: "bg-rose-500/12 dark:bg-rose-500/15",
    text: "text-rose-600 dark:text-rose-400",
    ring: "ring-rose-500/25",
    dot: "bg-rose-500",
    accentHex: "#f43f5e",
  },
  whatsapp: {
    label: "WhatsApp",
    bg: "bg-emerald-500/12 dark:bg-emerald-500/15",
    text: "text-emerald-600 dark:text-emerald-400",
    ring: "ring-emerald-500/25",
    dot: "bg-emerald-500",
    accentHex: "#10b981",
  },
  calendar: {
    label: "Calendar",
    bg: "bg-sky-500/12 dark:bg-sky-500/15",
    text: "text-sky-600 dark:text-sky-400",
    ring: "ring-sky-500/25",
    dot: "bg-sky-500",
    accentHex: "#0ea5e9",
  },
  telegram: {
    label: "Telegram",
    bg: "bg-blue-500/12 dark:bg-blue-500/15",
    text: "text-blue-600 dark:text-blue-400",
    ring: "ring-blue-500/25",
    dot: "bg-blue-500",
    accentHex: "#3b82f6",
  },
  notes: {
    label: "Notes",
    bg: "bg-amber-500/12 dark:bg-amber-500/15",
    text: "text-amber-600 dark:text-amber-400",
    ring: "ring-amber-500/25",
    dot: "bg-amber-500",
    accentHex: "#f59e0b",
  },
};

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1 && diffMin >= -2) return "Now";
  if (diffMin > 0 && diffMin < 60) return `${diffMin}m`;
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], { day: "numeric", month: "short" });
}

export function formatFullTimestamp(iso: string): string {
  return new Date(iso).toLocaleString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function avatarColorClass(seed: string): string {
  const palette = [
    "bg-indigo-500/18 text-indigo-700 dark:text-indigo-300",
    "bg-emerald-500/18 text-emerald-700 dark:text-emerald-300",
    "bg-sky-500/18 text-sky-700 dark:text-sky-300",
    "bg-rose-500/18 text-rose-700 dark:text-rose-300",
    "bg-amber-500/18 text-amber-700 dark:text-amber-300",
    "bg-violet-500/18 text-violet-700 dark:text-violet-300",
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return palette[Math.abs(hash) % palette.length];
}
