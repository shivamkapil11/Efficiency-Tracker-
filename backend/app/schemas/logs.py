from __future__ import annotations

from datetime import date, time

from pydantic import BaseModel, ConfigDict, Field


class TimeBlockBase(BaseModel):
    start_time: str
    title: str
    category: str
    duration_minutes: int = Field(ge=0)
    focus_score: int = Field(ge=0, le=100)
    energy_level: str
    narrative: str = ""
    drucker_action: str = Field(pattern="^(keep|offload|stop)$")


class TimeBlockCreate(TimeBlockBase):
    pass


class TimeBlockResponse(TimeBlockBase):
    id: int
    sort_order: int

    model_config = ConfigDict(from_attributes=True)


class DailyLogResponse(BaseModel):
    id: int
    log_date: date
    raw_text: str | None
    wake_up_time: time | None
    efficiency_score: int
    friction_insight: str
    key_wins: list[str]
    time_blocks: list[TimeBlockResponse]
    drucker_summary: dict[str, int]

    model_config = ConfigDict(from_attributes=True)


class SubmitLogRequest(BaseModel):
    date: date
    raw_text: str | None = None
    manual_blocks: list[TimeBlockCreate] = Field(default_factory=list)
    mode: str = Field(default="parse", pattern="^(parse|manual|hybrid)$")


class BriefPointersUpdate(BaseModel):
    pointers: list[str] = Field(default_factory=list)


class ParsedLogPayload(BaseModel):
    wake_up_time: str | None = None
    time_blocks: list[TimeBlockCreate]
    efficiency_score: int = Field(ge=0, le=100)
    key_wins: list[str]
    friction_insight: str
