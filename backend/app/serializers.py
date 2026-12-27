"""Serialization helpers mapping SQLAlchemy models to Pydantic DTOs."""

from __future__ import annotations

from app.models import Conversation, Label, Message
from app.schemas import (
    ConversationDetailOut,
    ConversationSummaryOut,
    LabelOut,
    MessageOut,
)


def serialize_label(label: Label, conversation_count: int = 0) -> LabelOut:
    return LabelOut(
        id=label.id,
        name=label.name,
        color=label.color,
        conversation_count=conversation_count,
    )


def serialize_message(message: Message) -> MessageOut:
    return MessageOut(
        id=message.id,
        conversation_id=message.conversation_id,
        external_message_id=message.external_message_id,
        sender_name=message.sender_name,
        sender_handle=message.sender_handle,
        direction=message.direction,  # type: ignore[arg-type]
        subject=message.subject,
        body=message.body,
        metadata=message.extra_metadata or {},
        is_read=message.is_read,
        sent_at=message.sent_at,
        created_at=message.created_at,
    )


def serialize_conversation_summary(conv: Conversation) -> ConversationSummaryOut:
    return ConversationSummaryOut(
        id=conv.id,
        source_account_id=conv.source_account_id,
        platform=conv.source_account.platform,  # type: ignore[arg-type]
        source_display_name=conv.source_account.display_name,
        external_thread_id=conv.external_thread_id,
        title=conv.title,
        subtitle=conv.subtitle,
        snippet=conv.snippet,
        conversation_type=conv.conversation_type,  # type: ignore[arg-type]
        participants=conv.participants or [],
        metadata=conv.extra_metadata or {},
        unread_count=conv.unread_count,
        is_pinned=conv.is_pinned,
        is_starred=conv.is_starred,
        is_archived=conv.is_archived,
        message_count=len(conv.messages),
        labels=[serialize_label(lbl) for lbl in sorted(conv.labels, key=lambda l: l.name.lower())],
        last_message_at=conv.last_message_at,
        created_at=conv.created_at,
        updated_at=conv.updated_at,
    )


def serialize_conversation_detail(conv: Conversation) -> ConversationDetailOut:
    summary = serialize_conversation_summary(conv)
    return ConversationDetailOut(
        **summary.model_dump(),
        messages=[serialize_message(msg) for msg in sorted(conv.messages, key=lambda m: m.sent_at)],
    )
