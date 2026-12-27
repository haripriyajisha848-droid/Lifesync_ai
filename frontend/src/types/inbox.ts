export type PlatformType = "gmail" | "whatsapp" | "calendar" | "telegram" | "notes";
export type ConversationKind = "email" | "chat" | "event" | "note";
export type MessageDirection = "inbound" | "outbound" | "system";
export type InboxView = "all" | "unread" | "starred" | "pinned" | "archived";

export interface SourceAccount {
  id: string;
  platform: PlatformType;
  display_name: string;
  account_handle: string;
  status: string;
  last_synced_at: string | null;
  conversation_count: number;
  unread_count: number;
}

export interface InboxStats {
  all_count: number;
  unread_count: number;
  starred_count: number;
  pinned_count: number;
  archived_count: number;
}

export interface Label {
  id: string;
  name: string;
  color: string;
  conversation_count: number;
}

export interface Participant {
  name: string;
  handle: string;
  role?: string | null;
}

export interface Message {
  id: string;
  conversation_id: string;
  external_message_id: string | null;
  sender_name: string;
  sender_handle: string;
  direction: MessageDirection;
  subject: string | null;
  body: string;
  metadata: Record<string, unknown>;
  is_read: boolean;
  sent_at: string;
  created_at: string;
}

export interface ConversationSummary {
  id: string;
  source_account_id: string;
  platform: PlatformType;
  source_display_name: string;
  external_thread_id: string | null;
  title: string;
  subtitle: string | null;
  snippet: string;
  conversation_type: ConversationKind;
  participants: Participant[];
  metadata: Record<string, unknown>;
  unread_count: number;
  is_pinned: boolean;
  is_starred: boolean;
  is_archived: boolean;
  message_count: number;
  labels: Label[];
  last_message_at: string;
  created_at: string;
  updated_at: string;
}

export interface ConversationDetail extends ConversationSummary {
  messages: Message[];
}

export interface SearchMatch {
  conversation: ConversationSummary;
  matched_in: string[];
  matched_message: Message | null;
}

export interface SearchResponse {
  query: string;
  total: number;
  results: SearchMatch[];
}

export interface ConversationCreateInput {
  platform: PlatformType;
  title: string;
  subtitle?: string;
  sender_name?: string;
  sender_handle?: string;
  direction?: MessageDirection;
  subject?: string;
  body: string;
  label_ids?: string[];
  is_pinned?: boolean;
  is_starred?: boolean;
}

export interface ConversationUpdateInput {
  title?: string;
  is_pinned?: boolean;
  is_starred?: boolean;
  is_archived?: boolean;
  mark_read?: boolean;
  label_ids?: string[];
}
