from __future__ import annotations

from datetime import date

from pydantic import BaseModel

from app.schemas.logs import DailyLogResponse


class KpiCard(BaseModel):
    id: str
    label: str
    value: str
    delta: str
    up: bool
    sub: str


class AgendaBlock(BaseModel):
    time: str
    block: str
    category: str
    focus: int
    duration: str


class TrendPoint(BaseModel):
    label: str
    value: int


class FocusSession(BaseModel):
    id: int
    title: str
    date: str
    length: str
    score: int
    tag: str


class EnergySeriesPoint(BaseModel):
    h: int
    v: int


class DashboardStatsResponse(BaseModel):
    date: date
    kpis: list[KpiCard]
    trend: list[int]
    heatmap: list[list[float]]
    radial: dict[str, str | int | float]
    agenda_summary: dict[str, str | int]
    agenda_blocks: list[AgendaBlock]
    energy_curve: list[EnergySeriesPoint]
    energy_cards: list[dict[str, str]]
    focus_sessions: list[FocusSession]
    weekly_bars: list[dict[str, str | float]]
    review: dict
    active_log: DailyLogResponse | None = None


class SubmitLogResponse(BaseModel):
    message: str
    daily_log: DailyLogResponse
    dashboard_stats: DashboardStatsResponse
