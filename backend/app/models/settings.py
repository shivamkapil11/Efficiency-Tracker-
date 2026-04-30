from __future__ import annotations

from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class SettingsProfile(Base):
    __tablename__ = "settings_profile"

    id: Mapped[int] = mapped_column(primary_key=True, default=1)
    profile_name: Mapped[str] = mapped_column(String(80), default="Shivam")
    deep_work_target_hours: Mapped[int] = mapped_column(Integer, default=20)
    meeting_cap_hours: Mapped[int] = mapped_column(Integer, default=18)
    quiet_hours_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    quiet_start: Mapped[str] = mapped_column(String(5), default="21:00")
    quiet_end: Mapped[str] = mapped_column(String(5), default="07:00")
    start_week_on_monday: Mapped[bool] = mapped_column(Boolean, default=True)
    metric_units: Mapped[bool] = mapped_column(Boolean, default=True)
    share_weekly_brief: Mapped[bool] = mapped_column(Boolean, default=True)
    keyboard_only_mode: Mapped[bool] = mapped_column(Boolean, default=False)
