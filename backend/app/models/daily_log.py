from __future__ import annotations

from datetime import date, datetime, time
from typing import Optional

from sqlalchemy import Date, DateTime, ForeignKey, Integer, JSON, String, Text, Time, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class DailyLog(Base):
    __tablename__ = "daily_logs"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    log_date: Mapped[date] = mapped_column(Date, unique=True, index=True)
    raw_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    wake_up_time: Mapped[Optional[time]] = mapped_column(Time, nullable=True)
    efficiency_score: Mapped[int] = mapped_column(Integer, default=0)
    friction_insight: Mapped[str] = mapped_column(Text, default="")
    key_wins: Mapped[list[str]] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    time_blocks: Mapped[list["TimeBlock"]] = relationship(
        back_populates="daily_log",
        cascade="all, delete-orphan",
        order_by="TimeBlock.sort_order",
    )


class TimeBlock(Base):
    __tablename__ = "time_blocks"
    __table_args__ = (
        UniqueConstraint("daily_log_id", "sort_order", name="uq_time_blocks_daily_log_sort_order"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    daily_log_id: Mapped[int] = mapped_column(ForeignKey("daily_logs.id", ondelete="CASCADE"), index=True)
    start_time: Mapped[time] = mapped_column(Time)
    title: Mapped[str] = mapped_column(String(255))
    category: Mapped[str] = mapped_column(String(64))
    duration_minutes: Mapped[int] = mapped_column(Integer)
    focus_score: Mapped[int] = mapped_column(Integer)
    energy_level: Mapped[str] = mapped_column(String(16))
    narrative: Mapped[str] = mapped_column(Text, default="")
    drucker_action: Mapped[str] = mapped_column(String(16), default="keep")
    sort_order: Mapped[int] = mapped_column(Integer)

    daily_log: Mapped[DailyLog] = relationship(back_populates="time_blocks")
