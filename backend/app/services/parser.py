from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import time

from app.schemas.logs import ParsedLogPayload, TimeBlockCreate


TIME_RE = re.compile(r"(?P<hour>\d{1,2})(?::(?P<minute>\d{2}))?\s*(?P<meridiem>am|pm)?", re.IGNORECASE)
DURATION_RE = re.compile(r"(?:(?P<hours>\d+)h)?\s*(?:(?P<minutes>\d+)m)?", re.IGNORECASE)


@dataclass
class ParsedLine:
    start_time: str
    title: str
    category: str
    duration_minutes: int
    focus_score: int
    energy_level: str
    narrative: str
    drucker_action: str


def normalize_clock(raw: str | None) -> str | None:
    if not raw:
        return None
    match = TIME_RE.search(raw)
    if not match:
        return None

    hour = int(match.group("hour"))
    minute = int(match.group("minute") or 0)
    meridiem = (match.group("meridiem") or "").lower()

    if meridiem == "pm" and hour != 12:
        hour += 12
    if meridiem == "am" and hour == 12:
        hour = 0

    hour %= 24
    minute %= 60
    return f"{hour:02d}:{minute:02d}"


def infer_category(text: str) -> str:
    lowered = text.lower()
    if any(token in lowered for token in ["meeting", "sync", "1:1", "standup", "review call"]):
        return "Meeting"
    if any(token in lowered for token in ["walk", "lunch", "break", "reset", "recovery"]):
        return "Recovery"
    if any(token in lowered for token in ["email", "inbox", "approval", "admin", "ops"]):
        return "Admin"
    if any(token in lowered for token in ["plan", "review", "shutdown", "priorit", "top-3"]):
        return "Planning"
    if any(token in lowered for token in ["analysis", "model", "research"]):
        return "Analysis"
    return "Deep Work"


def infer_duration(text: str, category: str) -> int:
    match = DURATION_RE.search(text)
    if match and (match.group("hours") or match.group("minutes")):
        return int(match.group("hours") or 0) * 60 + int(match.group("minutes") or 0)

    defaults = {
        "Deep Work": 90,
        "Meeting": 45,
        "Planning": 30,
        "Admin": 35,
        "Recovery": 40,
        "Analysis": 75,
    }
    return defaults.get(category, 45)


def infer_focus(category: str, text: str) -> int:
    base = {
        "Deep Work": 88,
        "Analysis": 82,
        "Planning": 74,
        "Meeting": 58,
        "Admin": 46,
        "Recovery": 0,
    }.get(category, 65)
    lowered = text.lower()
    if any(token in lowered for token in ["draft", "write", "memo", "strategy", "board"]):
        base += 6
    if any(token in lowered for token in ["email", "approval", "ops"]):
        base -= 6
    return max(0, min(100, base))


def infer_energy(start_time: str) -> str:
    hour = int(start_time.split(":")[0])
    if hour < 11:
        return "High"
    if hour < 16:
        return "Med"
    return "Low" if hour >= 19 else "Med"


def infer_drucker_action(category: str, focus_score: int) -> str:
    if category in {"Deep Work", "Analysis", "Planning"} and focus_score >= 70:
        return "keep"
    if category in {"Meeting", "Admin"}:
        return "offload"
    if category == "Recovery":
        return "keep"
    return "stop" if focus_score < 35 else "offload"


def parse_line(raw_line: str, index: int) -> ParsedLine:
    normalized = raw_line.strip(" -\t")
    time_hint = normalize_clock(normalized) or f"{7 + index:02d}:00"
    cleaned = TIME_RE.sub("", normalized, count=1).strip(" -:") or f"Block {index + 1}"
    category = infer_category(cleaned)
    duration_minutes = infer_duration(cleaned, category)
    focus_score = infer_focus(category, cleaned)
    energy_level = infer_energy(time_hint)
    drucker_action = infer_drucker_action(category, focus_score)
    return ParsedLine(
        start_time=time_hint,
        title=cleaned[:255],
        category=category,
        duration_minutes=duration_minutes,
        focus_score=focus_score,
        energy_level=energy_level,
        narrative=normalized,
        drucker_action=drucker_action,
    )


class MockLogParser:
    def parse(self, raw_text: str | None) -> ParsedLogPayload:
        lines = [line.strip() for line in (raw_text or "").splitlines() if line.strip()]
        wake_time = normalize_clock(raw_text or "")

        if not lines:
            lines = [
                "06:45 Morning review and priority pass",
                "08:00 Focus work 1h 30m",
                "10:30 Leadership sync 45m",
                "14:00 Deep work session 1h 45m",
                "16:30 Inbox clear and approvals 35m",
            ]

        parsed_lines = [parse_line(line, index) for index, line in enumerate(lines[:8])]
        time_blocks = [
            TimeBlockCreate(
                start_time=item.start_time,
                title=item.title,
                category=item.category,
                duration_minutes=item.duration_minutes,
                focus_score=item.focus_score,
                energy_level=item.energy_level,
                narrative=item.narrative,
                drucker_action=item.drucker_action,
            )
            for item in parsed_lines
        ]

        scored = [block.focus_score for block in time_blocks if block.focus_score > 0]
        efficiency_score = round(sum(scored) / max(1, len(scored)))
        key_wins = [block.title for block in time_blocks if block.drucker_action == "keep"][:3]
        meeting_admin = [block for block in time_blocks if block.category in {"Meeting", "Admin"}]
        friction_insight = (
            "Administrative load is fragmenting the day."
            if len(meeting_admin) >= 3
            else "The day stays cleaner when the highest-leverage block lands before lunch."
        )
        return ParsedLogPayload(
            wake_up_time=wake_time,
            time_blocks=time_blocks,
            efficiency_score=efficiency_score,
            key_wins=key_wins,
            friction_insight=friction_insight,
        )
