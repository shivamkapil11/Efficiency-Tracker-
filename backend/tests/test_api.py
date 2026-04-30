import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient


TEST_DB = Path(__file__).resolve().parent / "test_tracker.db"
os.environ["EET_DATABASE_URL"] = f"sqlite+aiosqlite:///{TEST_DB.as_posix()}"
if TEST_DB.exists():
    TEST_DB.unlink()

from app.main import create_app  # noqa: E402

app = create_app()


@pytest.fixture()
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_get_dashboard_stats(client):
    response = client.get("/api/v1/dashboard/stats", params={"date": "2026-04-24"})
    assert response.status_code == 200
    payload = response.json()
    assert payload["date"] == "2026-04-24"
    assert len(payload["kpis"]) == 4
    assert len(payload["heatmap"]) == 7


def test_get_log_and_drucker_summary(client):
    response = client.get("/api/v1/logs/2026-04-24")
    assert response.status_code == 200
    payload = response.json()
    assert payload["log_date"] == "2026-04-24"
    assert payload["drucker_summary"]["keep"] >= 1
    assert payload["time_blocks"][0]["start_time"] == "07:00"


def test_future_day_initializes_empty_log(client):
    stats_response = client.get("/api/v1/dashboard/stats", params={"date": "2026-05-01"})
    assert stats_response.status_code == 200
    stats_payload = stats_response.json()
    assert stats_payload["date"] == "2026-05-01"
    assert stats_payload["active_log"]["log_date"] == "2026-05-01"
    assert stats_payload["active_log"]["time_blocks"] == []
    assert [card["value"] for card in stats_payload["kpis"]] == ["0h", "0", "0h", "0"]
    assert stats_payload["agenda_summary"]["status"] == "Ready"
    assert stats_payload["review"]["shipped"] == []
    assert stats_payload["review"]["slipped"] == []
    assert all(value == 0 for column in stats_payload["heatmap"] for value in column)

    log_response = client.get("/api/v1/logs/2026-05-01")
    assert log_response.status_code == 200
    log_payload = log_response.json()
    assert log_payload["log_date"] == "2026-05-01"
    assert log_payload["drucker_summary"] == {"keep": 0, "offload": 0, "stop": 0}


def test_submit_log_parse_mode(client):
    response = client.post(
        "/api/v1/logs/submit",
        json={
            "date": "2026-05-02",
            "raw_text": "Wake 6:20am\n07:00 Focus work drafting 2h\n10:00 Client sync 45m\n14:00 Admin cleanup 30m",
            "mode": "parse",
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["daily_log"]["log_date"] == "2026-05-02"
    assert len(payload["daily_log"]["time_blocks"]) >= 3
    assert payload["dashboard_stats"]["active_log"]["log_date"] == "2026-05-02"
    assert payload["dashboard_stats"]["review"]["shipped"]


def test_update_brief_pointers(client):
    response = client.patch(
        "/api/v1/logs/2026-05-01/brief",
        json={"pointers": ["Prepare investor note", "Send weekly summary"]},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["daily_log"]["log_date"] == "2026-05-01"
    assert payload["daily_log"]["key_wins"] == ["Prepare investor note", "Send weekly summary"]
    assert payload["dashboard_stats"]["active_log"]["key_wins"] == ["Prepare investor note", "Send weekly summary"]


def test_submit_manual_block_mode(client):
    response = client.post(
        "/api/v1/logs/submit",
        json={
            "date": "2026-05-10",
            "mode": "manual",
            "manual_blocks": [
                {
                    "start_time": "08:00",
                    "title": "Deep planning",
                    "category": "Deep Work",
                    "duration_minutes": 90,
                    "focus_score": 88,
                    "energy_level": "High",
                    "narrative": "Protected planning block.",
                    "drucker_action": "keep",
                }
            ],
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["daily_log"]["log_date"] == "2026-05-10"
    assert payload["daily_log"]["time_blocks"][0]["title"] == "Deep planning"
    assert payload["dashboard_stats"]["kpis"][0]["value"] == "1.5h"


def test_compare_endpoint(client):
    response = client.get("/api/v1/compare", params={"anchor_date": "2026-04-24", "period": "week"})
    assert response.status_code == 200
    payload = response.json()
    assert payload["period"] == "week"
    assert "deep_focus_hours" in payload["deltas"]


def test_compare_endpoint_handles_clean_start_week(client):
    response = client.get("/api/v1/compare", params={"anchor_date": "2026-05-01", "period": "week"})
    assert response.status_code == 200
    payload = response.json()
    assert payload["current"]["deep_focus_hours"] == 0
    assert payload["previous"]["deep_focus_hours"] == 0
    assert payload["deltas"]["output_score"] == 0


def test_goals_and_settings_persist(client):
    goals = client.get("/api/v1/goals")
    assert goals.status_code == 200
    assert goals.json() == []

    created_goal = client.post(
        "/api/v1/goals",
        json={
            "title": "Track May hours",
            "tag": "daily",
            "owner": "Shivam",
            "due_date": "2026-05-31",
            "progress": 0,
            "status": "active",
        },
    )
    assert created_goal.status_code == 200
    assert created_goal.json()["title"] == "Track May hours"

    settings_response = client.put(
        "/api/v1/settings",
        json={"profile_name": "Shivam", "meeting_cap_hours": 16, "keyboard_only_mode": True},
    )
    assert settings_response.status_code == 200
    payload = settings_response.json()
    assert payload["profile_name"] == "Shivam"
    assert payload["meeting_cap_hours"] == 16
    assert payload["keyboard_only_mode"] is True
