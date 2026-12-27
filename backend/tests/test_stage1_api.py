"""Unit and integration tests for Stage 1 Unified Inbox API."""

from __future__ import annotations

from app.seed import seed_database


def test_health_endpoint(client):
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["stage"] == 1
    assert data["conversation_count"] == 16
    assert data["message_count"] >= 20


def test_seed_is_idempotent(db_session):
    second = seed_database(db_session)
    assert second == {"sources": 0, "labels": 0, "conversations": 0, "messages": 0}


def test_sources_and_stats(client):
    res = client.get("/api/v1/sources")
    assert res.status_code == 200
    platforms = [s["platform"] for s in res.json()]
    assert platforms == ["gmail", "whatsapp", "calendar", "telegram", "notes"]

    stats = client.get("/api/v1/stats")
    assert stats.status_code == 200
    body = stats.json()
    assert body["all_count"] == 16
    assert body["pinned_count"] == 3
    assert body["unread_count"] > 0
    assert body["archived_count"] == 0


def test_filter_conversations_by_source(client):
    gmail = client.get("/api/v1/conversations?source=gmail").json()
    assert len(gmail) == 4
    assert all(c["platform"] == "gmail" for c in gmail)

    wa = client.get("/api/v1/conversations?source=whatsapp").json()
    assert len(wa) == 4
    assert all(c["platform"] == "whatsapp" for c in wa)

    cal = client.get("/api/v1/conversations?source=calendar").json()
    assert len(cal) == 3

    tg = client.get("/api/v1/conversations?source=telegram").json()
    assert len(tg) == 2

    notes = client.get("/api/v1/conversations?source=notes").json()
    assert len(notes) == 3


def test_cross_platform_search(client):
    res = client.get("/api/v1/search?q=project%20review")
    assert res.status_code == 200
    data = res.json()
    assert data["total"] >= 2
    platforms = {item["conversation"]["platform"] for item in data["results"]}
    assert "whatsapp" in platforms
    assert "calendar" in platforms

    filtered = client.get("/api/v1/conversations?q=immunization").json()
    assert len(filtered) >= 1
    assert any(c["platform"] == "notes" for c in filtered)


def test_create_reply_update_archive_and_delete_conversation(client):
    create_res = client.post(
        "/api/v1/conversations",
        json={
            "platform": "notes",
            "title": "Stage 1 QA Checklist",
            "body": "Verify search, filters, pin, star, and reply persistence.",
        },
    )
    assert create_res.status_code == 201
    conv = create_res.json()
    conv_id = conv["id"]
    assert conv["platform"] == "notes"
    assert len(conv["messages"]) == 1

    # Append message
    msg_res = client.post(
        f"/api/v1/conversations/{conv_id}/messages",
        json={"body": "All Stage 1 backend tests passing."},
    )
    assert msg_res.status_code == 201
    assert msg_res.json()["body"] == "All Stage 1 backend tests passing."

    # Pin, star, archive
    patch_res = client.patch(
        f"/api/v1/conversations/{conv_id}",
        json={"is_pinned": True, "is_starred": True, "is_archived": True},
    )
    assert patch_res.status_code == 200
    updated = patch_res.json()
    assert updated["is_pinned"] is True
    assert updated["is_starred"] is True
    assert updated["is_archived"] is True

    # Excluded from default inbox, included in archived view
    assert all(c["id"] != conv_id for c in client.get("/api/v1/conversations").json())
    assert any(c["id"] == conv_id for c in client.get("/api/v1/conversations?view=archived").json())

    # Mark unread and back to read
    unread = client.patch(f"/api/v1/conversations/{conv_id}", json={"mark_read": False}).json()
    assert unread["unread_count"] >= 1
    read = client.patch(f"/api/v1/conversations/{conv_id}", json={"mark_read": True}).json()
    assert read["unread_count"] == 0

    # Delete conversation
    del_res = client.delete(f"/api/v1/conversations/{conv_id}")
    assert del_res.status_code == 204
    assert client.get(f"/api/v1/conversations/{conv_id}").status_code == 404


def test_labels_crud_and_assignment(client):
    create = client.post("/api/v1/labels", json={"name": "Demo", "color": "#14b8a6"})
    assert create.status_code == 201
    label = create.json()

    # Duplicate rejected (case-insensitive)
    dup = client.post("/api/v1/labels", json={"name": "demo", "color": "#14b8a6"})
    assert dup.status_code == 409

    # Assign label to a conversation and filter by it
    first_conv = client.get("/api/v1/conversations").json()[0]
    assigned = client.patch(
        f"/api/v1/conversations/{first_conv['id']}",
        json={"label_ids": [label["id"]]},
    )
    assert assigned.status_code == 200
    assert [l["id"] for l in assigned.json()["labels"]] == [label["id"]]

    filtered = client.get(f"/api/v1/conversations?label_id={label['id']}").json()
    assert len(filtered) == 1
    assert filtered[0]["id"] == first_conv["id"]

    # Delete label cleanly
    assert client.delete(f"/api/v1/labels/{label['id']}").status_code == 204
