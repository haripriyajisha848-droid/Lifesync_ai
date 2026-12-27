"""Idempotent sample data seeder for Stage 1 (Gmail, WhatsApp, Calendar, Telegram, Notes)."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models import Conversation, Label, Message, SourceAccount


def _dt(year: int, month: int, day: int, hour: int, minute: int) -> datetime:
    return datetime(year, month, day, hour, minute, tzinfo=timezone.utc)


def _snippet(text: str, max_len: int = 120) -> str:
    compact = " ".join(text.strip().split())
    return compact if len(compact) <= max_len else compact[: max_len - 1].rstrip() + "…"


def seed_database(db: Session) -> dict[str, int]:
    """Populate Stage 1 sample datasets only if the database is empty.

    Returns counts of created records so tests can assert idempotency.
    """
    if db.query(SourceAccount).count() > 0:
        return {"sources": 0, "labels": 0, "conversations": 0, "messages": 0}

    sync_time = _dt(2026, 12, 27, 4, 0)

    sources_data = [
        SourceAccount(
            platform="gmail",
            display_name="Gmail",
            account_handle="team.lifesync@gmail.com",
            status="sample",
            last_synced_at=sync_time,
        ),
        SourceAccount(
            platform="whatsapp",
            display_name="WhatsApp",
            account_handle="+91 98400 01234 (LifeSync Business)",
            status="sample",
            last_synced_at=sync_time,
        ),
        SourceAccount(
            platform="calendar",
            display_name="Calendar",
            account_handle="primary@google.calendar",
            status="sample",
            last_synced_at=sync_time,
        ),
        SourceAccount(
            platform="telegram",
            display_name="Telegram",
            account_handle="@lifesync_dev_bot",
            status="sample",
            last_synced_at=sync_time,
        ),
        SourceAccount(
            platform="notes",
            display_name="Notes",
            account_handle="Local Personal Vault",
            status="sample",
            last_synced_at=sync_time,
        ),
    ]
    db.add_all(sources_data)
    db.flush()
    sources = {s.platform: s for s in sources_data}

    labels_data = [
        Label(name="Urgent", color="#ef4444"),
        Label(name="Project", color="#6366f1"),
        Label(name="Meetings", color="#0ea5e9"),
        Label(name="Deadlines", color="#f59e0b"),
        Label(name="Health", color="#10b981"),
        Label(name="Personal", color="#a855f7"),
    ]
    db.add_all(labels_data)
    db.flush()
    labels = {l.name: l for l in labels_data}

    sample_threads = [
        # ---------------- GMAIL (4 threads) ----------------
        {
            "platform": "gmail",
            "external_thread_id": "gmail-thread-1001",
            "title": "Final-Year Project Submission Deadline — 29 December",
            "subtitle": "Dr. Kavitha Sundaram <kavitha.s@college.edu>",
            "conversation_type": "email",
            "is_pinned": True,
            "is_starred": True,
            "labels": ["Urgent", "Project", "Deadlines"],
            "participants": [
                {"name": "Dr. Kavitha Sundaram", "handle": "kavitha.s@college.edu", "role": "Faculty Advisor"},
                {"name": "Haripriya M", "handle": "haripriya@lifesync.local", "role": "You"},
                {"name": "Abdiel J", "handle": "abdiel@lifesync.local", "role": "Team Member"},
                {"name": "Abinayashree R", "handle": "abinayashree@lifesync.local", "role": "Team Member"},
            ],
            "metadata": {
                "folder": "INBOX",
                "origin": "sample_dataset",
                "source_channel": "Gmail",
                "has_attachments": True,
            },
            "messages": [
                {
                    "external_message_id": "gm-1001-1",
                    "sender_name": "Dr. Kavitha Sundaram",
                    "sender_handle": "kavitha.s@college.edu",
                    "direction": "inbound",
                    "subject": "Final-Year Project Submission Deadline — 29 December",
                    "body": (
                        "Dear Team,\n\n"
                        "Please ensure your Phase-2 documentation and working Stage 1 repository link "
                        "are uploaded to the department portal by 29 December 2026 at 5:00 PM IST.\n\n"
                        "Required deliverables:\n"
                        "- System architecture diagram and database ER schema\n"
                        "- Working unified inbox demo (screenshots or local recording)\n"
                        "- Individual contribution summary for Abdiel, Abinayashree, and Haripriya\n\n"
                        "Best regards,\nDr. Kavitha Sundaram"
                    ),
                    "metadata": {
                        "to": ["haripriya@lifesync.local", "abdiel@lifesync.local", "abinayashree@lifesync.local"],
                        "attachments": [{"name": "Submission_Checklist_2026.pdf", "size": "248 KB"}],
                    },
                    "is_read": False,
                    "sent_at": _dt(2026, 12, 27, 3, 25),
                },
                {
                    "external_message_id": "gm-1001-2",
                    "sender_name": "Haripriya M",
                    "sender_handle": "haripriya@lifesync.local",
                    "direction": "outbound",
                    "subject": "Re: Final-Year Project Submission Deadline — 29 December",
                    "body": (
                        "Thank you, Ma'am. We have locked Stage 1 scope (unified inbox with sample data "
                        "and PostgreSQL-ready FastAPI backend) and will submit everything well before "
                        "5:00 PM on 29 December."
                    ),
                    "metadata": {
                        "to": ["kavitha.s@college.edu"],
                        "cc": ["abdiel@lifesync.local", "abinayashree@lifesync.local"],
                    },
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 27, 3, 42),
                },
            ],
        },
        {
            "platform": "gmail",
            "external_thread_id": "gmail-thread-1002",
            "title": "IEEE Student Symposium — Camera-Ready Formatting Notes",
            "subtitle": "Symposium Editorial <editorial@ieee-student.org>",
            "conversation_type": "email",
            "is_pinned": False,
            "is_starred": True,
            "labels": ["Deadlines", "Project"],
            "participants": [
                {"name": "Symposium Editorial", "handle": "editorial@ieee-student.org", "role": "Organizer"},
                {"name": "Haripriya M", "handle": "haripriya@lifesync.local", "role": "You"},
            ],
            "metadata": {
                "folder": "INBOX",
                "origin": "sample_dataset",
                "source_channel": "Gmail",
                "has_attachments": True,
            },
            "messages": [
                {
                    "external_message_id": "gm-1002-1",
                    "sender_name": "Symposium Editorial",
                    "sender_handle": "editorial@ieee-student.org",
                    "direction": "inbound",
                    "subject": "IEEE Student Symposium — Camera-Ready Formatting Notes",
                    "body": (
                        "Hello Authors,\n\n"
                        "Congratulations on making it to the review shortlist for LifeSync AI. "
                        "Please update Section III to clearly distinguish your unified inbox foundation "
                        "from the evidence-aware conflict reconciliation contribution.\n\n"
                        "Revision window closes on 04 January 2027."
                    ),
                    "metadata": {
                        "to": ["haripriya@lifesync.local"],
                        "attachments": [{"name": "IEEE_Review_Comments.docx", "size": "92 KB"}],
                    },
                    "is_read": False,
                    "sent_at": _dt(2026, 12, 26, 14, 10),
                },
            ],
        },
        {
            "platform": "gmail",
            "external_thread_id": "gmail-thread-1003",
            "title": "Campus Innovation Hackathon — Team Confirmation",
            "subtitle": "Innovation Cell <hackathon@college.edu>",
            "conversation_type": "email",
            "is_pinned": False,
            "is_starred": False,
            "labels": ["Meetings", "Project"],
            "participants": [
                {"name": "Innovation Cell", "handle": "hackathon@college.edu", "role": "Organizer"},
                {"name": "Haripriya M", "handle": "haripriya@lifesync.local", "role": "You"},
            ],
            "metadata": {"folder": "INBOX", "origin": "sample_dataset", "source_channel": "Gmail"},
            "messages": [
                {
                    "external_message_id": "gm-1003-1",
                    "sender_name": "Innovation Cell",
                    "sender_handle": "hackathon@college.edu",
                    "direction": "inbound",
                    "subject": "Campus Innovation Hackathon — Team Confirmation",
                    "body": (
                        "Hi Team LifeSync,\n\n"
                        "Your team slot (Table B-12) is confirmed for the internal prototype showcase "
                        "on 08 January 2027 in Seminar Hall 2. Check-in starts at 9:00 AM.\n\n"
                        "Bring a laptop with local demo fallback in case campus Wi-Fi fluctuates."
                    ),
                    "metadata": {"to": ["haripriya@lifesync.local"]},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 25, 11, 20),
                },
            ],
        },
        {
            "platform": "gmail",
            "external_thread_id": "gmail-thread-1004",
            "title": "Feedback on LifeSync AI Database Schema Draft",
            "subtitle": "Abdiel J <abdiel@lifesync.local>",
            "conversation_type": "email",
            "is_pinned": False,
            "is_starred": False,
            "labels": ["Project"],
            "participants": [
                {"name": "Abdiel J", "handle": "abdiel@lifesync.local", "role": "Team Member"},
                {"name": "Haripriya M", "handle": "haripriya@lifesync.local", "role": "You"},
            ],
            "metadata": {"folder": "INBOX", "origin": "sample_dataset", "source_channel": "Gmail"},
            "messages": [
                {
                    "external_message_id": "gm-1004-1",
                    "sender_name": "Abdiel J",
                    "sender_handle": "abdiel@lifesync.local",
                    "direction": "inbound",
                    "subject": "Feedback on LifeSync AI Database Schema Draft",
                    "body": (
                        "Hey Haripriya,\n\n"
                        "The Stage 1 tables look super clean. Keeping external_thread_id, external_message_id, "
                        "and JSONB metadata on conversations and messages means my Stage 3 extraction pipeline "
                        "and Stage 4 evidence links can attach cleanly without rewriting Stage 1.\n\n"
                        "— Abdiel"
                    ),
                    "metadata": {"to": ["haripriya@lifesync.local"]},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 24, 17, 5),
                },
            ],
        },
        # ---------------- WHATSAPP (4 threads) ----------------
        {
            "platform": "whatsapp",
            "external_thread_id": "wa-thread-2001",
            "title": "Project Review Postponed Update",
            "subtitle": "Abdiel J (Forwarded to LifeSync)",
            "conversation_type": "chat",
            "is_pinned": True,
            "is_starred": True,
            "labels": ["Urgent", "Meetings", "Project"],
            "participants": [
                {"name": "Abdiel J", "handle": "+91 98401 22334", "role": "Sender"},
                {"name": "Haripriya M", "handle": "+91 98400 01234", "role": "You"},
            ],
            "metadata": {
                "origin": "forwarded_message_sample",
                "source_channel": "WhatsApp Business Cloud API (Simulated)",
                "encrypted_source_note": "User-forwarded message sample",
            },
            "messages": [
                {
                    "external_message_id": "wa-2001-1",
                    "sender_name": "Abdiel J",
                    "sender_handle": "+91 98401 22334",
                    "direction": "inbound",
                    "body": "Hey, the project review has been postponed from 28 December 10 AM to 30 December at 2 PM.",
                    "metadata": {"forwarded": True, "original_chat": "CSE Final Year Review Group"},
                    "is_read": False,
                    "sent_at": _dt(2026, 12, 27, 3, 50),
                },
                {
                    "external_message_id": "wa-2001-2",
                    "sender_name": "Abdiel J",
                    "sender_handle": "+91 98401 22334",
                    "direction": "inbound",
                    "body": "Lab 304 is booked for the new slot. We should confirm with Dr. Kavitha before moving the calendar invite.",
                    "metadata": {"forwarded": True},
                    "is_read": False,
                    "sent_at": _dt(2026, 12, 27, 3, 52),
                },
                {
                    "external_message_id": "wa-2001-3",
                    "sender_name": "Haripriya M",
                    "sender_handle": "+91 98400 01234",
                    "direction": "outbound",
                    "body": "Got it! Keeping this thread pinned so we can verify against the Calendar event on 28 Dec.",
                    "metadata": {"delivery_status": "read"},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 27, 3, 55),
                },
            ],
        },
        {
            "platform": "whatsapp",
            "external_thread_id": "wa-thread-2002",
            "title": "Abinayashree R — UI & Design Sync",
            "subtitle": "+91 98402 55678",
            "conversation_type": "chat",
            "is_pinned": False,
            "is_starred": False,
            "labels": ["Project"],
            "participants": [
                {"name": "Abinayashree R", "handle": "+91 98402 55678", "role": "Team Member"},
                {"name": "Haripriya M", "handle": "+91 98400 01234", "role": "You"},
            ],
            "metadata": {"origin": "sample_dataset", "source_channel": "WhatsApp"},
            "messages": [
                {
                    "external_message_id": "wa-2002-1",
                    "sender_name": "Abinayashree R",
                    "sender_handle": "+91 98402 55678",
                    "direction": "inbound",
                    "body": "Should we use Beeper as the layout inspiration for Stage 1? Three-column view feels super crisp.",
                    "metadata": {},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 26, 16, 20),
                },
                {
                    "external_message_id": "wa-2002-2",
                    "sender_name": "Haripriya M",
                    "sender_handle": "+91 98400 01234",
                    "direction": "outbound",
                    "body": "Yes! Three columns: Sources sidebar, conversation list with search, and message preview + details drawer.",
                    "metadata": {"delivery_status": "read"},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 26, 16, 24),
                },
                {
                    "external_message_id": "wa-2002-3",
                    "sender_name": "Abinayashree R",
                    "sender_handle": "+91 98402 55678",
                    "direction": "inbound",
                    "body": "Perfect. Let's make sure Light & Dark mode both look clean and keep Stage 1 focused without fake AI buttons.",
                    "metadata": {},
                    "is_read": False,
                    "sent_at": _dt(2026, 12, 26, 16, 31),
                },
            ],
        },
        {
            "platform": "whatsapp",
            "external_thread_id": "wa-thread-2003",
            "title": "Family — Pediatrician Checkup",
            "subtitle": "Meera (Family)",
            "conversation_type": "chat",
            "is_pinned": False,
            "is_starred": False,
            "labels": ["Health", "Personal"],
            "participants": [
                {"name": "Meera", "handle": "+91 94440 88991", "role": "Family"},
                {"name": "Haripriya M", "handle": "+91 98400 01234", "role": "You"},
            ],
            "metadata": {"origin": "sample_dataset", "source_channel": "WhatsApp"},
            "messages": [
                {
                    "external_message_id": "wa-2003-1",
                    "sender_name": "Meera",
                    "sender_handle": "+91 94440 88991",
                    "direction": "inbound",
                    "body": "Reminder: Baby Aarav's 6-week immunization visit is coming up next Tuesday morning at Rainbow Clinic. Please bring the immunization card.",
                    "metadata": {},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 25, 19, 12),
                },
                {
                    "external_message_id": "wa-2003-2",
                    "sender_name": "Haripriya M",
                    "sender_handle": "+91 98400 01234",
                    "direction": "outbound",
                    "body": "Saved it in my Notes checklist! This is exactly the kind of reminder Stage 9 will automate.",
                    "metadata": {"delivery_status": "read"},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 25, 19, 20),
                },
            ],
        },
        {
            "platform": "whatsapp",
            "external_thread_id": "wa-thread-2004",
            "title": "AI Systems Lab Batch B",
            "subtitle": "Group • 18 participants",
            "conversation_type": "chat",
            "is_pinned": False,
            "is_starred": False,
            "labels": ["Meetings"],
            "participants": [
                {"name": "Pranav K", "handle": "+91 98410 11223", "role": "Class Rep"},
                {"name": "Sruthi V", "handle": "+91 98410 44556", "role": "Member"},
                {"name": "Haripriya M", "handle": "+91 98400 01234", "role": "You"},
            ],
            "metadata": {"origin": "sample_dataset", "source_channel": "WhatsApp Group", "is_group": True},
            "messages": [
                {
                    "external_message_id": "wa-2004-1",
                    "sender_name": "Pranav K",
                    "sender_handle": "+91 98410 11223",
                    "direction": "inbound",
                    "body": "Heads up everyone — tomorrow's afternoon lab demo slot might be moved to Lab 201 because of server maintenance.",
                    "metadata": {},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 24, 9, 45),
                },
            ],
        },
        # ---------------- CALENDAR (3 events) ----------------
        {
            "platform": "calendar",
            "external_thread_id": "gcal-event-3001",
            "title": "Project Review Meeting",
            "subtitle": "28 Dec 2026 · 10:00 AM – 11:00 AM",
            "conversation_type": "event",
            "is_pinned": True,
            "is_starred": False,
            "labels": ["Meetings", "Project", "Urgent"],
            "participants": [
                {"name": "Dr. Kavitha Sundaram", "handle": "kavitha.s@college.edu", "role": "Organizer"},
                {"name": "Abdiel J", "handle": "abdiel@lifesync.local", "role": "Attendee"},
                {"name": "Abinayashree R", "handle": "abinayashree@lifesync.local", "role": "Attendee"},
                {"name": "Haripriya M", "handle": "haripriya@lifesync.local", "role": "Attendee"},
            ],
            "metadata": {
                "event_status": "confirmed",
                "start_time": "2026-12-28T10:00:00+05:30",
                "end_time": "2026-12-28T11:00:00+05:30",
                "location": "CS Department Seminar Hall A",
                "organizer": "Dr. Kavitha Sundaram",
                "source_channel": "Google Calendar (Sample)",
            },
            "messages": [
                {
                    "external_message_id": "gc-3001-1",
                    "sender_name": "Google Calendar",
                    "sender_handle": "calendar-notification@google.com",
                    "direction": "system",
                    "subject": "Project Review Meeting",
                    "body": (
                        "Present LifeSync AI Stage 1 unified inbox prototype, repository layout, "
                        "database ER schema, and Stage 2 integration plan.\n\n"
                        "Note: Keep an eye on forwarded messages for any schedule updates."
                    ),
                    "metadata": {
                        "event_card": {
                            "title": "Project Review Meeting",
                            "date_label": "Monday, 28 December 2026",
                            "time_label": "10:00 AM – 11:00 AM IST",
                            "location": "CS Department Seminar Hall A",
                            "status": "Confirmed (Sample)",
                            "organizer": "Dr. Kavitha Sundaram",
                        }
                    },
                    "is_read": False,
                    "sent_at": _dt(2026, 12, 26, 10, 0),
                },
            ],
        },
        {
            "platform": "calendar",
            "external_thread_id": "gcal-event-3002",
            "title": "Weekly Team Sync — LifeSync AI",
            "subtitle": "28 Dec 2026 · 4:00 PM – 4:45 PM",
            "conversation_type": "event",
            "is_pinned": False,
            "is_starred": False,
            "labels": ["Meetings", "Project"],
            "participants": [
                {"name": "Haripriya M", "handle": "haripriya@lifesync.local", "role": "Organizer"},
                {"name": "Abdiel J", "handle": "abdiel@lifesync.local", "role": "Attendee"},
                {"name": "Abinayashree R", "handle": "abinayashree@lifesync.local", "role": "Attendee"},
            ],
            "metadata": {
                "event_status": "confirmed",
                "start_time": "2026-12-28T16:00:00+05:30",
                "end_time": "2026-12-28T16:45:00+05:30",
                "location": "Google Meet (meet.google.com/sample-lifesync)",
                "organizer": "Haripriya M",
                "source_channel": "Google Calendar (Sample)",
            },
            "messages": [
                {
                    "external_message_id": "gc-3002-1",
                    "sender_name": "Google Calendar",
                    "sender_handle": "calendar-notification@google.com",
                    "direction": "system",
                    "subject": "Weekly Team Sync — LifeSync AI",
                    "body": (
                        "Agenda:\n"
                        "1. Demo Stage 1 unified inbox search & filtering\n"
                        "2. Finalize Gmail OAuth test credentials for Stage 2\n"
                        "3. Assign unit testing checklist across all three members"
                    ),
                    "metadata": {
                        "event_card": {
                            "title": "Weekly Team Sync — LifeSync AI",
                            "date_label": "Monday, 28 December 2026",
                            "time_label": "4:00 PM – 4:45 PM IST",
                            "location": "Google Meet (sample link)",
                            "status": "Confirmed (Sample)",
                            "organizer": "Haripriya M",
                        }
                    },
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 25, 15, 30),
                },
            ],
        },
        {
            "platform": "calendar",
            "external_thread_id": "gcal-event-3003",
            "title": "Final Demo Rehearsal",
            "subtitle": "30 Dec 2026 · 2:00 PM – 3:00 PM",
            "conversation_type": "event",
            "is_pinned": False,
            "is_starred": True,
            "labels": ["Meetings", "Deadlines"],
            "participants": [
                {"name": "Abdiel J", "handle": "abdiel@lifesync.local", "role": "Organizer"},
                {"name": "Abinayashree R", "handle": "abinayashree@lifesync.local", "role": "Attendee"},
                {"name": "Haripriya M", "handle": "haripriya@lifesync.local", "role": "Attendee"},
            ],
            "metadata": {
                "event_status": "tentative",
                "start_time": "2026-12-30T14:00:00+05:30",
                "end_time": "2026-12-30T15:00:00+05:30",
                "location": "Main Lab 304",
                "organizer": "Abdiel J",
                "source_channel": "Google Calendar (Sample)",
            },
            "messages": [
                {
                    "external_message_id": "gc-3003-1",
                    "sender_name": "Google Calendar",
                    "sender_handle": "calendar-notification@google.com",
                    "direction": "system",
                    "subject": "Final Demo Rehearsal",
                    "body": (
                        "Dry run of slides and end-to-end walkthrough. Notice this slot overlaps "
                        "with the postponed Project Review date mentioned on WhatsApp!"
                    ),
                    "metadata": {
                        "event_card": {
                            "title": "Final Demo Rehearsal",
                            "date_label": "Wednesday, 30 December 2026",
                            "time_label": "2:00 PM – 3:00 PM IST",
                            "location": "Main Lab 304",
                            "status": "Tentative (Sample)",
                            "organizer": "Abdiel J",
                        }
                    },
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 24, 12, 0),
                },
            ],
        },
        # ---------------- TELEGRAM (2 threads) ----------------
        {
            "platform": "telegram",
            "external_thread_id": "tg-thread-4001",
            "title": "AI Research Study Group",
            "subtitle": "@ai_research_chennai • 142 members",
            "conversation_type": "chat",
            "is_pinned": False,
            "is_starred": False,
            "labels": ["Project"],
            "participants": [
                {"name": "Vikram S", "handle": "@vikram_ml", "role": "Admin"},
                {"name": "Divya N", "handle": "@divya_nlp", "role": "Member"},
                {"name": "Haripriya M", "handle": "@haripriya_dev", "role": "You"},
            ],
            "metadata": {"origin": "sample_dataset", "source_channel": "Telegram", "is_group": True},
            "messages": [
                {
                    "external_message_id": "tg-4001-1",
                    "sender_name": "Vikram S",
                    "sender_handle": "@vikram_ml",
                    "direction": "inbound",
                    "body": "Anyone using Pydantic structured outputs for date/entity extraction from messy chat messages? Sharing a great benchmark thread shortly.",
                    "metadata": {},
                    "is_read": False,
                    "sent_at": _dt(2026, 12, 26, 21, 15),
                },
                {
                    "external_message_id": "tg-4001-2",
                    "sender_name": "Divya N",
                    "sender_handle": "@divya_nlp",
                    "direction": "inbound",
                    "body": "Tip: always keep the raw message timestamp and timezone alongside the extracted date so phrases like 'next Monday' stay traceable.",
                    "metadata": {},
                    "is_read": False,
                    "sent_at": _dt(2026, 12, 26, 21, 22),
                },
            ],
        },
        {
            "platform": "telegram",
            "external_thread_id": "tg-thread-4002",
            "title": "Campus Placement Alerts",
            "subtitle": "@placement_updates_2027 • Channel",
            "conversation_type": "chat",
            "is_pinned": False,
            "is_starred": False,
            "labels": ["Deadlines", "Personal"],
            "participants": [
                {"name": "Placement Bot", "handle": "@placement_updates_2027", "role": "Channel"},
            ],
            "metadata": {"origin": "sample_dataset", "source_channel": "Telegram Channel"},
            "messages": [
                {
                    "external_message_id": "tg-4002-1",
                    "sender_name": "Placement Bot",
                    "sender_handle": "@placement_updates_2027",
                    "direction": "inbound",
                    "body": "Reminder: Upload your updated resume PDF to the placement portal before 31 December 2026, 11:59 PM.",
                    "metadata": {},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 25, 8, 30),
                },
            ],
        },
        # ---------------- NOTES (3 threads) ----------------
        {
            "platform": "notes",
            "external_thread_id": "note-5001",
            "title": "Stage 1 Architecture Checklist",
            "subtitle": "Personal Note · Updated today",
            "conversation_type": "note",
            "is_pinned": False,
            "is_starred": True,
            "labels": ["Project"],
            "participants": [
                {"name": "Haripriya M", "handle": "you@lifesync.local", "role": "Author"},
            ],
            "metadata": {"origin": "local_note_sample", "source_channel": "LifeSync Notes"},
            "messages": [
                {
                    "external_message_id": "nt-5001-1",
                    "sender_name": "Haripriya M",
                    "sender_handle": "you@lifesync.local",
                    "direction": "outbound",
                    "subject": "Stage 1 Architecture Checklist",
                    "body": (
                        "Stage 1 — Unified Inbox (Beeper-inspired)\n"
                        "[x] Three-column layout: Sources sidebar, Conversation list, Message preview\n"
                        "[x] Sample datasets for Gmail, WhatsApp, Calendar, Telegram, and Notes\n"
                        "[x] Cross-platform search and label filtering\n"
                        "[x] PostgreSQL-compatible SQLAlchemy schema + SQLite zero-setup dev mode\n"
                        "[x] Source provenance metadata drawer ready for Stage 3–4\n"
                        "[ ] Team walkthrough & approval before starting Stage 2 (real APIs)"
                    ),
                    "metadata": {"format": "checklist"},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 27, 2, 10),
                },
            ],
        },
        {
            "platform": "notes",
            "external_thread_id": "note-5002",
            "title": "Demo Day Script — Stage 1 Walkthrough",
            "subtitle": "Personal Note",
            "conversation_type": "note",
            "is_pinned": False,
            "is_starred": False,
            "labels": ["Meetings", "Project"],
            "participants": [
                {"name": "Haripriya M", "handle": "you@lifesync.local", "role": "Author"},
            ],
            "metadata": {"origin": "local_note_sample", "source_channel": "LifeSync Notes"},
            "messages": [
                {
                    "external_message_id": "nt-5002-1",
                    "sender_name": "Haripriya M",
                    "sender_handle": "you@lifesync.local",
                    "direction": "outbound",
                    "subject": "Demo Day Script — Stage 1 Walkthrough",
                    "body": (
                        "Demo Flow (2 minutes):\n"
                        "1. Open LifeSync AI → All Inbox shows messages from all 5 sources together.\n"
                        "2. Filter by Gmail to show the 29 Dec submission deadline.\n"
                        "3. Filter by WhatsApp to show the forwarded Project Review postponement.\n"
                        "4. Filter by Calendar to show the 28 Dec review and 30 Dec rehearsal cards.\n"
                        "5. Press Ctrl+K and search 'project review' to surface cross-platform matches.\n"
                        "6. Open the Details drawer to highlight raw source provenance ready for Stage 3."
                    ),
                    "metadata": {"format": "text"},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 26, 11, 40),
                },
            ],
        },
        {
            "platform": "notes",
            "external_thread_id": "note-5003",
            "title": "Newborn Immunization Schedule Notes (Future Stage 9)",
            "subtitle": "Personal Note · Reference",
            "conversation_type": "note",
            "is_pinned": False,
            "is_starred": False,
            "labels": ["Health", "Personal"],
            "participants": [
                {"name": "Haripriya M", "handle": "you@lifesync.local", "role": "Author"},
            ],
            "metadata": {"origin": "local_note_sample", "source_channel": "LifeSync Notes"},
            "messages": [
                {
                    "external_message_id": "nt-5003-1",
                    "sender_name": "Haripriya M",
                    "sender_handle": "you@lifesync.local",
                    "direction": "outbound",
                    "subject": "Newborn Immunization Schedule Notes (Future Stage 9)",
                    "body": (
                        "Initial reference notes based on India's National Immunization Schedule:\n"
                        "- At birth: BCG, OPV-0, Hepatitis B\n"
                        "- 6 weeks: OPV-1, Pentavalent-1, RVV-1, fIPV-1, PCV-1\n"
                        "- 10 weeks: OPV-2, Pentavalent-2, RVV-2\n"
                        "- 14 weeks: OPV-3, Pentavalent-3, fIPV-2, RVV-3, PCV-2\n"
                        "- 9–12 months: MR-1, applicable JE-1, PCV booster\n\n"
                        "Always verify schedule adjustments with a pediatrician. Automated module will be built in Stage 9."
                    ),
                    "metadata": {"format": "reference"},
                    "is_read": True,
                    "sent_at": _dt(2026, 12, 23, 18, 0),
                },
            ],
        },
    ]

    conv_count = 0
    msg_count = 0

    for item in sample_threads:
        msgs = item["messages"]
        last_msg = max(msgs, key=lambda m: m["sent_at"])
        unread_count = sum(1 for m in msgs if not m["is_read"] and m["direction"] != "outbound")

        conv = Conversation(
            source_account_id=sources[item["platform"]].id,
            external_thread_id=item["external_thread_id"],
            title=item["title"],
            subtitle=item["subtitle"],
            snippet=_snippet(last_msg["body"]),
            conversation_type=item["conversation_type"],
            participants=item["participants"],
            extra_metadata=item["metadata"],
            unread_count=unread_count,
            is_pinned=item["is_pinned"],
            is_starred=item["is_starred"],
            is_archived=False,
            last_message_at=last_msg["sent_at"],
            created_at=min(m["sent_at"] for m in msgs),
            updated_at=last_msg["sent_at"],
            labels=[labels[name] for name in item["labels"]],
        )
        db.add(conv)
        db.flush()
        conv_count += 1

        for m in msgs:
            db.add(
                Message(
                    conversation_id=conv.id,
                    external_message_id=m["external_message_id"],
                    sender_name=m["sender_name"],
                    sender_handle=m["sender_handle"],
                    direction=m["direction"],
                    subject=m.get("subject"),
                    body=m["body"],
                    extra_metadata=m.get("metadata", {}),
                    is_read=m["is_read"],
                    sent_at=m["sent_at"],
                    created_at=m["sent_at"],
                )
            )
            msg_count += 1

    db.commit()
    return {
        "sources": len(sources_data),
        "labels": len(labels_data),
        "conversations": conv_count,
        "messages": msg_count,
    }
