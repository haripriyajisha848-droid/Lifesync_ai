"""Cross-platform unified search endpoint."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Conversation, SourceAccount
from app.schemas import PlatformType, SearchMatchOut, SearchResponseOut
from app.serializers import serialize_conversation_summary, serialize_message

router = APIRouter(prefix="/search", tags=["Search"])


@router.get("", response_model=SearchResponseOut)
def search_inbox(
    q: str = Query(..., min_length=1, max_length=200),
    source: PlatformType | None = Query(default=None),
    include_archived: bool = Query(default=True),
    db: Session = Depends(get_db),
) -> SearchResponseOut:
    needle = q.strip().lower()
    if not needle:
        return SearchResponseOut(query=q, total=0, results=[])

    query = db.query(Conversation).options(
        joinedload(Conversation.source_account),
        joinedload(Conversation.labels),
        joinedload(Conversation.messages),
    )
    if not include_archived:
        query = query.filter(Conversation.is_archived.is_(False))
    if source is not None:
        query = query.join(Conversation.source_account).filter(SourceAccount.platform == source)

    conversations = query.order_by(Conversation.last_message_at.desc()).all()

    seen: set[str] = set()
    matches: list[SearchMatchOut] = []
    for conv in conversations:
        if conv.id in seen:
            continue
        seen.add(conv.id)

        matched_in: list[str] = []
        matched_msg = None

        if needle in conv.title.lower():
            matched_in.append("title")
        if conv.subtitle and needle in conv.subtitle.lower():
            matched_in.append("subtitle")
        if any(needle in lbl.name.lower() for lbl in conv.labels):
            matched_in.append("label")
        if any(
            needle in str(p.get("name", "")).lower() or needle in str(p.get("handle", "")).lower()
            for p in (conv.participants or [])
        ):
            matched_in.append("participant")

        for msg in sorted(conv.messages, key=lambda m: m.sent_at, reverse=True):
            if (
                needle in msg.body.lower()
                or needle in msg.sender_name.lower()
                or (msg.subject and needle in msg.subject.lower())
            ):
                matched_msg = msg
                if "message" not in matched_in:
                    matched_in.append("message")
                break

        if matched_in:
            matches.append(
                SearchMatchOut(
                    conversation=serialize_conversation_summary(conv),
                    matched_in=matched_in,
                    matched_message=serialize_message(matched_msg) if matched_msg else None,
                )
            )

    return SearchResponseOut(query=q.strip(), total=len(matches), results=matches)
