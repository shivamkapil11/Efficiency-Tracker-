from __future__ import annotations

from pydantic import BaseModel, ConfigDict


class SettingsResponse(BaseModel):
    id: int
    profile_name: str
    deep_work_target_hours: int
    meeting_cap_hours: int
    quiet_hours_enabled: bool
    quiet_start: str
    quiet_end: str
    start_week_on_monday: bool
    metric_units: bool
    share_weekly_brief: bool
    keyboard_only_mode: bool

    model_config = ConfigDict(from_attributes=True)


class SettingsUpdate(BaseModel):
    profile_name: str | None = None
    deep_work_target_hours: int | None = None
    meeting_cap_hours: int | None = None
    quiet_hours_enabled: bool | None = None
    quiet_start: str | None = None
    quiet_end: str | None = None
    start_week_on_monday: bool | None = None
    metric_units: bool | None = None
    share_weekly_brief: bool | None = None
    keyboard_only_mode: bool | None = None
