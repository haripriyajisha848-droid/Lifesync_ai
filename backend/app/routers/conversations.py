"""Conversations and messages CRUD endpoints."""

from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Conversation, Label, Message, SourceAccount
from app.schemas import (
    ConversationCreate,
    ConversationDetailOut,
    ConversationSummaryOut,
    ConversationUpdate,
    MessageCreate,
    MessageOut,
    PlatformType,
)
from app.serializers import (
    serialize_conversation_detail,
    serialize_conversation_summary,
    serialize_message,
)

router = APIRouter(prefix="/conversations", tags=["Conversations"])

DEFAULT_CONV_TYPE = {
    "gmail": "email",
    "whatsapp": "chat",
    "calendar": "event",
    "telegram": "chat",
    "notes": "note",
}


def _snippet(text: str, max_len: int = 120) -> str:
    compact = " ".join(text.strip().split())
    return compact if len(compact) <= max_len else compact[: max_len - 1].rstrip() + "…"


def _load_conversation(db: Session, conversation_id: str) -> Conversation:
    conv = (
        db.query(Conversation)
        .options(
            joinedload(Conversation.source_account),
            joinedload(Conversation.labels),
            joinedload(Conversation.messages),
        )
        .filter(Conversation.id == conversation_id)
        .first()
    )
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return conv


@router.get("", response_model=list[ConversationSummaryOut])
def list_conversations(
    source: PlatformType | None = Query(default=None),
    view: str = Query(default="all", pattern="^(all|unread|starred|pinned|archived)$"),
    label_id: str | None = Query(default=None),
    q: str | None = Query(default=None, max_length=200),
    db: Session = Depends(get_db),
) -> list[ConversationSummaryOut]:
    query = db.query(Conversation).options(
        joinedload(Conversation.source_account),
        joinedload(Conversation.labels),
        joinedload(Conversation.messages),
    )

    if view == "archived":
        query = query.filter(Conversation.is_archived.is_(True))
    else:
        query = query.filter(Conversation.is_archived.is_(False))
        if view == "unread":
            query = query.filter(Conversation.unread_count > 0)
        elif view == "starred":
            query = query.filter(Conversation.is_starred.is_(True))
        elif view == "pinned":
            query = query.filter(Conversation.is_pinned.is_(True))

    if source is not None:
        query = query.join(Conversation.source_account).filter(SourceAccount.platform == source)

    if label_id is not None:
        query = query.join(Conversation.labels).filter(Label.id == label_id)

    if q and q.strip():
        pattern = f"%{q.strip()}%"
        msg_sub = db.query(Message.conversation_id).filter(
            or_(
                Message.body.ilike(pattern),
                Message.sender_name.ilike(pattern),
                Message.subject.ilike(pattern),
            )
        )
        query = query.filter(
            or_(
                Conversation.title.ilike(pattern),
                Conversation.subtitle.ilike(pattern),
                Conversation.snippet.ilike(pattern),
                Conversation.id.in_(msg_sub),
            )
        )

    conversations = (
        query.order_by(Conversation.is_pinned.desc(), Conversation.last_message_at.desc())
        .all()
    )
    # Deduplicate rows caused by joinedload on collections.
    seen: set[str] = set()
    unique: list[Conversation] = []
    for conv in conversations:
        if conv.id not in seen:
            seen.add(conv.id)
            unique.append(conv)

    return [serialize_conversation_summary(c) for c in unique]


@router.post("", response_model=ConversationDetailOut, status_code=status.HTTP_201_CREATED)
def create_conversation(
    payload: ConversationCreate,
    db: Session = Depends(get_db),
) -> ConversationDetailOut:
    source = db.query(SourceAccount).filter(SourceAccount.platform == payload.platform).first()
    if not source:
        raise HTTPException(status_code=404, detail=f"Source '{payload.platform}' not configured.")

    now = datetime.now(timezone.utc)
    conv_type = payload.conversation_type or DEFAULT_CONV_TYPE[payload.platform]
    participants = payload.participants or [
        {"name": payload.sender_name, "handle": payload.sender_handle, "role": "Author"}
    ]

    labels: list[Label] = []
    if payload.label_ids:
        labels = db.query(Label).filter(Label.id.in_(payload.label_ids)).all()

    meta = dict(payload.metadata)
    meta.setdefault("origin", "user_created_stage1")
    meta.setdefault("source_channel", source.display_name)

    conv = Conversation(
        source_account_id=source.id,
        title=payload.title.strip(),
        subtitle=payload.subtitle or f"{payload.sender_name} · {source.display_name}",
        snippet=_snippet(payload.body),
        conversation_type=conv_type,
        participants=participants,
        extra_metadata=meta,
        unread_count=1 if payload.direction == "inbound" else 0,
        is_pinned=payload.is_pinned,
        is_starred=payload.is_starred,
        is_archived=False,
        last_message_at=now,
        created_at=now,
        updated_at=now,
        labels=labels,
    )
    db.add(conv)
    db.flush()

    msg = Message(
        conversation_id=conv.id,
        sender_name=payload.sender_name.strip(),
        sender_handle=payload.sender_handle.strip(),
        direction=payload.direction,
        subject=payload.subject or (payload.title.strip() if conv_type in ("email", "note") else None),
        body=payload.body.strip(),
        extra_metadata={"created_via": "stage1_compose"},
        is_read=payload.direction != "inbound",
        sent_at=now,
        created_at=now,
    )
    db.add(msg)
    db.commit()

    return serialize_conversation_detail(_load_conversation(db, conv.id))


@router.get("/{conversation_id}", response_model=ConversationDetailOut)
def get_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
) -> ConversationDetailOut:
    return serialize_conversation_detail(_load_conversation(db, conversation_id))


@router.patch("/{conversation_id}", response_model=ConversationDetailOut)
def update_conversation(
    conversation_id: str,
    payload: ConversationUpdate,
    db: Session = Depends(get_db),
) -> ConversationDetailOut:
    conv = _load_conversation(db, conversation_id)

    if payload.title is not None:
        conv.title = payload.title.strip()
    if payload.is_pinned is not None:
        conv.is_pinned = payload.is_pinned
    if payload.is_starred is not None:
        conv.is_starred = payload.is_starred
    if payload.is_archived is not None:
        conv.is_archived = payload.is_archived
    if payload.unread_count is not None:
        conv.unread_count = payload.unread_count
    if payload.mark_read is True:
        conv.unread_count = 0
        for msg in conv.messages:
            msg.is_read = True
    elif payload.mark_read is False:
        conv.unread_count = max(1, conv.unread_count)
        if conv.messages:
            conv.messages[-1].is_read = False

    if payload.label_ids is not None:
        labels = db.query(Label).filter(Label.id.in_(payload.label_ids)).all()
        conv.labels = labels

    conv.updated_at = datetime.now(timezone.utc)
    db.commit()

    return serialize_conversation_detail(_load_conversation(db, conv.id))


@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(conversation_id: str, db: Session = Depends(get_db)) -> None:
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    db.delete(conv)
    db.commit()


@router.post(
    "/{conversation_id}/messages",
    response_model=MessageOut,
    status_code=status.HTTP_201_CREATED,
)
def add_message(
    conversation_id: str,
    payload: MessageCreate,
    db: Session = Depends(get_db),
) -> MessageOut:
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    now = datetime.now(timezone.utc)
    msg = Message(
        conversation_id=conv.id,
        sender_name=payload.sender_name.strip(),
        sender_handle=payload.sender_handle.strip(),
        direction=payload.direction,
        subject=payload.subject,
        body=payload.body.strip(),
        extra_metadata=payload.metadata,
        is_read=payload.direction != "inbound",
        sent_at=now,
        created_at=now,
    )
    db.add(msg)

    conv.snippet = _snippet(payload.body)
    conv.last_message_at = now
    conv.updated_at = now
    if payload.direction == "inbound":
        conv.unread_count += 1
    db.commit()
    db.refresh(msg)
    return serialize_message(msg)
