from __future__ import annotations

from datetime import date, datetime, time, timedelta
from math import cos, sin


ANCHOR_DATE = date(2026, 4, 24)
TRACKING_START_DATE = date(2026, 5, 1)

ANCHOR_BLOCKS = [
    {
        "start_time": "07:00",
        "title": "Morning review",
        "category": "Planning",
        "duration_minutes": 25,
        "focus_score": 78,
        "energy_level": "High",
        "narrative": "Reviewed Q2 OKRs. Rewrote top-3 priorities. Cleared inbox to zero.",
        "drucker_action": "keep",
    },
    {
        "start_time": "07:45",
        "title": "Strategy doc",
        "category": "Deep Work",
        "duration_minutes": 110,
        "focus_score": 94,
        "energy_level": "High",
        "narrative": "Drafted the market repositioning memo. 2 revisions. Shared with leadership for async review.",
        "drucker_action": "keep",
    },
    {
        "start_time": "10:00",
        "title": "Leadership sync",
        "category": "Meeting",
        "duration_minutes": 45,
        "focus_score": 55,
        "energy_level": "Med",
        "narrative": "Weekly leadership sync. Decided to slip the Nov launch by two weeks. Assigned three owners.",
        "drucker_action": "offload",
    },
    {
        "start_time": "11:00",
        "title": "1:1 with Priya",
        "category": "Meeting",
        "duration_minutes": 30,
        "focus_score": 62,
        "energy_level": "Med",
        "narrative": "Career conversation. Growth path toward Director. Agreed on an IC depth quarter.",
        "drucker_action": "keep",
    },
    {
        "start_time": "12:30",
        "title": "Lunch + walk",
        "category": "Recovery",
        "duration_minutes": 50,
        "focus_score": 0,
        "energy_level": "Low",
        "narrative": "Walked the loop. No phone. Ate protein + greens.",
        "drucker_action": "keep",
    },
    {
        "start_time": "14:00",
        "title": "Investor update prep",
        "category": "Deep Work",
        "duration_minutes": 130,
        "focus_score": 88,
        "energy_level": "High",
        "narrative": "Drafted board narrative. Pulled numbers. Built four slides. Left commentary for CFO.",
        "drucker_action": "keep",
    },
    {
        "start_time": "16:30",
        "title": "Email + async review",
        "category": "Admin",
        "duration_minutes": 40,
        "focus_score": 48,
        "energy_level": "Med",
        "narrative": "20 threads. 4 approvals. 1 hiring panel scheduled.",
        "drucker_action": "offload",
    },
    {
        "start_time": "17:30",
        "title": "End-of-day shutdown",
        "category": "Planning",
        "duration_minutes": 15,
        "focus_score": 70,
        "energy_level": "Med",
        "narrative": "Captured open loops. Set tomorrow's top-3. Closed laptop.",
        "drucker_action": "keep",
    },
]

DEMO_GOAL_TITLES = [
    "Protect 20 hrs deep work / wk",
    "Cap meetings at 18 hrs / wk",
    "Ship repositioning memo",
    "Hire VP Marketing",
    "Launch partner program",
]

SEED_GOALS = []

SEED_SETTINGS = {
    "id": 1,
    "profile_name": "Shivam",
    "deep_work_target_hours": 20,
    "meeting_cap_hours": 18,
    "quiet_hours_enabled": True,
    "quiet_start": "21:00",
    "quiet_end": "07:00",
    "start_week_on_monday": True,
    "metric_units": True,
    "share_weekly_brief": True,
    "keyboard_only_mode": False,
}

REVIEW_SEED = {
    "shipped": [
        "Board narrative v1",
        "Repositioning memo draft",
        "Reorg proposal to exec",
        "Pricing sensitivity model",
    ],
    "slipped": [
        "Nov launch, plus 2 weeks",
        "VP Marketing final slate",
        "Partner program v1",
    ],
    "carry": "Protect Tuesday and Thursday mornings. That is where the memo gets finished.",
    "time_allocation": [
        {"label": "Deep work", "value": 38, "color": "#D06E5C"},
        {"label": "Meetings", "value": 31, "color": "#8b8c9c"},
        {"label": "Admin", "value": 14, "color": "#6a6d72"},
        {"label": "Recovery", "value": 17, "color": "#2c343c"},
    ],
}


def parse_time(value: str) -> time:
    return datetime.strptime(value, "%H:%M").time()


def build_energy_curve() -> list[dict]:
    points = []
    for hour in range(24):
        value = 40 + sin((hour - 6) / 24 * 3.14159265 * 2) * 28 - (12 < hour < 15) * 12 + (18 < hour < 21) * 6
        points.append({"h": hour, "v": max(8, min(98, round(value)))})
    return points


def build_heatmap(anchor: date) -> list[list[float]]:
    grid = []
    for week in range(7):
        column = []
        for day_index in range(7):
            base = (sin((week * 7 + day_index) * 0.8) + 1) / 2
            jitter = ((week * 13 + day_index * 7) % 5) / 14
            column.append(round(min(1, max(0.06, base * 0.85 + jitter)), 2))
        grid.append(column)
    return grid


def build_trend_series() -> list[int]:
    values = []
    for index in range(28):
        t = index / 27
        value = 58 + sin(index * 0.55) * 14 + cos(index * 0.22) * 8 + t * 18
        values.append(round(value))
    return values


def status_from_progress(progress: int) -> str:
    if progress >= 70:
        return "on track"
    if progress >= 40:
        return "steady"
    return "at risk"


def generated_blocks(day: date) -> list[dict]:
    day_offset = (ANCHOR_DATE - day).days
    deep_minutes = [75, 80, 90, 95, 100, 120, 110][day.weekday()]
    meeting_minutes = [110, 95, 140, 80, 90, 25, 0][day.weekday()]
    second_deep = 55 + ((day_offset * 7) % 35)
    admin_minutes = 25 + ((day_offset * 11) % 30)
    recovery_minutes = 35 + ((day_offset * 3) % 20)
    focus_base = 70 + ((day_offset * 5) % 20)

    return [
        {
            "start_time": "07:15",
            "title": "Morning review",
            "category": "Planning",
            "duration_minutes": 25,
            "focus_score": min(95, focus_base),
            "energy_level": "High",
            "narrative": "Set priorities and trimmed open loops.",
            "drucker_action": "keep",
        },
        {
            "start_time": "08:00",
            "title": "Decision brief",
            "category": "Deep Work",
            "duration_minutes": deep_minutes,
            "focus_score": min(98, focus_base + 8),
            "energy_level": "High",
            "narrative": "Drafted the decision memo and clarified the ask.",
            "drucker_action": "keep",
        },
        {
            "start_time": "10:00",
            "title": "Leadership sync",
            "category": "Meeting",
            "duration_minutes": meeting_minutes,
            "focus_score": 46 + ((day_offset * 2) % 20),
            "energy_level": "Med",
            "narrative": "Weekly synchronization with owners and partners.",
            "drucker_action": "offload",
        },
        {
            "start_time": "12:30",
            "title": "Lunch + reset",
            "category": "Recovery",
            "duration_minutes": recovery_minutes,
            "focus_score": 0,
            "energy_level": "Low",
            "narrative": "Stepped away from the desk and reset attention.",
            "drucker_action": "keep",
        },
        {
            "start_time": "14:00",
            "title": "Strategy sprint",
            "category": "Deep Work",
            "duration_minutes": second_deep,
            "focus_score": min(96, focus_base + 4),
            "energy_level": "High",
            "narrative": "Protected quiet time for high-leverage work.",
            "drucker_action": "keep",
        },
        {
            "start_time": "16:30",
            "title": "Async review",
            "category": "Admin",
            "duration_minutes": admin_minutes,
            "focus_score": 42 + ((day_offset * 3) % 18),
            "energy_level": "Med",
            "narrative": "Cleared approvals and delegated follow-ups.",
            "drucker_action": "offload",
        },
    ]


def seed_log_payload(day: date) -> dict:
    if day == ANCHOR_DATE:
        return {
            "raw_text": "Reviewed Q2 OKRs, wrote the strategy memo, synchronized leadership, prepped the investor update, and closed the day cleanly.",
            "wake_up_time": parse_time("06:10"),
            "efficiency_score": 92,
            "friction_insight": "Meetings fragmented the middle of the day; the highest leverage work still landed before lunch and after 14:00.",
            "key_wins": ["Strategy doc draft complete", "Board narrative moved forward", "Tomorrow's top-3 set"],
            "time_blocks": ANCHOR_BLOCKS,
        }

    blocks = generated_blocks(day)
    deep_minutes = sum(block["duration_minutes"] for block in blocks if block["category"] == "Deep Work")
    meeting_minutes = sum(block["duration_minutes"] for block in blocks if block["category"] == "Meeting")
    focus_values = [block["focus_score"] for block in blocks if block["focus_score"] > 0]
    efficiency = round(sum(focus_values) / max(1, len(focus_values)))
    return {
        "raw_text": f"Seeded log for {day.isoformat()}",
        "wake_up_time": parse_time("06:30"),
        "efficiency_score": efficiency,
        "friction_insight": f"{meeting_minutes // 60}h {meeting_minutes % 60}m of meetings pressed into the middle of the day.",
        "key_wins": [
            f"{deep_minutes / 60:.1f}h of protected focus",
            "Async approvals cleared",
            "Shutdown routine completed",
        ],
        "time_blocks": blocks,
    }


def seed_log_dates(anchor: date, count: int = 56) -> list[date]:
    return [anchor - timedelta(days=offset) for offset in range(count)]
