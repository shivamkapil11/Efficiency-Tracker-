from __future__ import annotations

from datetime import date

from pydantic import BaseModel


class PeriodMetrics(BaseModel):
    label: str
    start_date: date
    end_date: date
    deep_focus_hours: float
    meeting_hours: float
    output_score: int
    energy_index: int
    drucker_summary: dict[str, int]


class CompareResponse(BaseModel):
    period: str
    anchor_date: date
    current: PeriodMetrics
    previous: PeriodMetrics
    deltas: dict[str, float | int]
