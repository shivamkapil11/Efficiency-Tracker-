from __future__ import annotations

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import DailyLog, Goal, SettingsProfile, TimeBlock
from app.services.seed_data import DEMO_GOAL_TITLES, SEED_GOALS, SEED_SETTINGS, parse_time, seed_log_dates, seed_log_payload


async def ensure_seed_data(session: AsyncSession, anchor_date) -> None:
    await session.execute(delete(Goal).where(Goal.title.in_(DEMO_GOAL_TITLES)))

    settings = await session.get(SettingsProfile, 1)
    if settings is None:
        session.add(SettingsProfile(**SEED_SETTINGS))
    elif not settings.profile_name:
        settings.profile_name = "Shivam"

    log_count = await session.scalar(select(func.count(DailyLog.id)))
    if log_count and log_count > 0:
        await session.commit()
        return

    for log_date in seed_log_dates(anchor_date):
        payload = seed_log_payload(log_date)
        daily_log = DailyLog(
            log_date=log_date,
            raw_text=payload["raw_text"],
            wake_up_time=payload["wake_up_time"],
            efficiency_score=payload["efficiency_score"],
            friction_insight=payload["friction_insight"],
            key_wins=payload["key_wins"],
        )
        for sort_order, block in enumerate(payload["time_blocks"]):
            daily_log.time_blocks.append(
                TimeBlock(
                    start_time=parse_time(block["start_time"]),
                    title=block["title"],
                    category=block["category"],
                    duration_minutes=block["duration_minutes"],
                    focus_score=block["focus_score"],
                    energy_level=block["energy_level"],
                    narrative=block["narrative"],
                    drucker_action=block["drucker_action"],
                    sort_order=sort_order,
                )
            )
        session.add(daily_log)

    for goal in SEED_GOALS:
        session.add(Goal(**goal))

    await session.commit()
