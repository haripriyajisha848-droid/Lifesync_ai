"""Custom labels management endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Conversation, Label, conversation_labels
from app.schemas import LabelCreate, LabelOut
from app.serializers import serialize_label

router = APIRouter(prefix="/labels", tags=["Labels"])


@router.get("", response_model=list[LabelOut])
def list_labels(db: Session = Depends(get_db)) -> list[LabelOut]:
    labels = db.query(Label).order_by(func.lower(Label.name).asc()).all()
    counts_rows = (
        db.query(conversation_labels.c.label_id, func.count(conversation_labels.c.conversation_id))
        .join(Conversation, Conversation.id == conversation_labels.c.conversation_id)
        .filter(Conversation.is_archived.is_(False))
        .group_by(conversation_labels.c.label_id)
        .all()
    )
    counts = {row[0]: int(row[1] or 0) for row in counts_rows}
    return [serialize_label(lbl, counts.get(lbl.id, 0)) for lbl in labels]


@router.post("", response_model=LabelOut, status_code=status.HTTP_201_CREATED)
def create_label(payload: LabelCreate, db: Session = Depends(get_db)) -> LabelOut:
    cleaned = payload.name.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="Label name cannot be empty.")

    existing = db.query(Label).filter(func.lower(Label.name) == cleaned.lower()).first()
    if existing:
        raise HTTPException(status_code=409, detail=f"Label '{cleaned}' already exists.")

    label = Label(name=cleaned, color=payload.color)
    db.add(label)
    db.commit()
    db.refresh(label)
    return serialize_label(label, 0)


@router.delete("/{label_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_label(label_id: str, db: Session = Depends(get_db)) -> None:
    label = db.query(Label).filter(Label.id == label_id).first()
    if not label:
        raise HTTPException(status_code=404, detail="Label not found.")
    db.delete(label)
    db.commit()
