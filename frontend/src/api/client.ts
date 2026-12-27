import type {
  ConversationCreateInput,
  ConversationDetail,
  ConversationSummary,
  ConversationUpdateInput,
  InboxStats,
  InboxView,
  Label,
  Message,
  MessageDirection,
  PlatformType,
  SearchResponse,
  SourceAccount,
} from "../types/inbox";

const API_BASE = "/api/v1";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    ...init,
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const payload = (await res.json()) as { detail?: string };
      if (payload.detail) detail = payload.detail;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export const api = {
  getSources: () => request<SourceAccount[]>("/sources"),
  getStats: () => request<InboxStats>("/stats"),
  getLabels: () => request<Label[]>("/labels"),
  createLabel: (name: string, color: string) =>
    request<Label>("/labels", {
      method: "POST",
      body: JSON.stringify({ name, color }),
    }),
  deleteLabel: (labelId: string) =>
    request<void>(`/labels/${labelId}`, { method: "DELETE" }),

  getConversations: (params: {
    source?: PlatformType | null;
    view?: InboxView;
    labelId?: string | null;
    q?: string;
  }) => {
    const qs = new URLSearchParams();
    if (params.source) qs.set("source", params.source);
    if (params.view) qs.set("view", params.view);
    if (params.labelId) qs.set("label_id", params.labelId);
    if (params.q?.trim()) qs.set("q", params.q.trim());
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<ConversationSummary[]>(`/conversations${suffix}`);
  },

  getConversation: (id: string) => request<ConversationDetail>(`/conversations/${id}`),

  createConversation: (payload: ConversationCreateInput) =>
    request<ConversationDetail>("/conversations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateConversation: (id: string, payload: ConversationUpdateInput) =>
    request<ConversationDetail>(`/conversations/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteConversation: (id: string) =>
    request<void>(`/conversations/${id}`, { method: "DELETE" }),

  addMessage: (
    conversationId: string,
    payload: {
      body: string;
      sender_name?: string;
      sender_handle?: string;
      direction?: MessageDirection;
      subject?: string;
    }
  ) =>
    request<Message>(`/conversations/${conversationId}/messages`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  search: (q: string, source?: PlatformType | null) => {
    const qs = new URLSearchParams({ q });
    if (source) qs.set("source", source);
    return request<SearchResponse>(`/search?${qs.toString()}`);
  },
};
