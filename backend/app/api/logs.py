from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import db
from app.models import DailyLog, TimeBlock
from app.schemas.dashboard import SubmitLogResponse
from app.schemas.logs import BriefPointersUpdate, DailyLogResponse, SubmitLogRequest
from app.services.analytics import compute_dashboard_stats, ensure_log, fetch_log, serialize_log
from app.services.parser import MockLogParser
from app.services.seed_data import parse_time


router = APIRouter(prefix="/logs", tags=["logs"])
parser = MockLogParser()


def parse_log_date(value: str):
    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid date format, expected YYYY-MM-DD.") from exc


@router.get("/{log_date}", response_model=DailyLogResponse)
async def get_log(log_date: str, session: AsyncSession = Depends(db.get_session)) -> DailyLogResponse:
    parsed_date = parse_log_date(log_date)

    log = await ensure_log(session, parsed_date)
    await session.commit()
    log = await fetch_log(session, parsed_date)
    return serialize_log(log)


@router.patch("/{log_date}/brief", response_model=SubmitLogResponse)
async def update_brief_pointers(
    log_date: str,
    payload: BriefPointersUpdate,
    session: AsyncSession = Depends(db.get_session),
) -> SubmitLogResponse:
    parsed_date = parse_log_date(log_date)
    daily_log = await ensure_log(session, parsed_date)

    pointers = [item.strip() for item in payload.pointers if item.strip()]
    daily_log.key_wins = pointers[:10]
    if not daily_log.friction_insight:
        daily_log.friction_insight = "Brief pointers updated."

    await session.commit()
    refreshed_log = await fetch_log(session, parsed_date)
    dashboard_stats = await compute_dashboard_stats(session, parsed_date)
    return SubmitLogResponse(
        message="Brief pointers saved.",
        daily_log=serialize_log(refreshed_log),
        dashboard_stats=dashboard_stats,
    )


@router.post("/submit", response_model=SubmitLogResponse)
async def submit_log(payload: SubmitLogRequest, session: AsyncSession = Depends(db.get_session)) -> SubmitLogResponse:
    daily_log = await fetch_log(session, payload.date)
    if daily_log is None:
        daily_log = DailyLog(log_date=payload.date, time_blocks=[])
        session.add(daily_log)
        existing_blocks = []
    else:
        existing_blocks = list(daily_log.time_blocks)
    parsed_result = parser.parse(payload.raw_text) if payload.mode in {"parse", "hybrid"} else None

    if payload.mode in {"parse", "hybrid"} and parsed_result is not None:
        daily_log.raw_text = payload.raw_text
        daily_log.wake_up_time = parse_time(parsed_result.wake_up_time) if parsed_result.wake_up_time else None
        daily_log.efficiency_score = parsed_result.efficiency_score
        daily_log.friction_insight = parsed_result.friction_insight
        daily_log.key_wins = parsed_result.key_wins
        for block in existing_blocks:
            await session.delete(block)
        await session.flush()
        existing_blocks = []
        source_blocks = list(parsed_result.time_blocks)
        if payload.mode == "hybrid":
            source_blocks.extend(payload.manual_blocks)
    else:
        source_blocks = payload.manual_blocks
        if payload.raw_text:
            daily_log.raw_text = payload.raw_text

    if payload.mode == "manual" and not payload.manual_blocks:
        raise HTTPException(status_code=400, detail="manual_blocks are required for manual mode.")

    start_index = len(existing_blocks)
    for sort_order, block in enumerate(source_blocks, start=start_index):
        daily_log.time_blocks.append(
            TimeBlock(
                start_time=parse_time(block.start_time),
                title=block.title,
                category=block.category,
                duration_minutes=block.duration_minutes,
                focus_score=block.focus_score,
                energy_level=block.energy_level,
                narrative=block.narrative,
                drucker_action=block.drucker_action,
                sort_order=sort_order,
            )
        )

    if payload.mode == "manual" and source_blocks:
        non_zero_focus = [block.focus_score for block in daily_log.time_blocks if block.focus_score > 0]
        daily_log.efficiency_score = round(sum(non_zero_focus) / max(1, len(non_zero_focus)))
        daily_log.friction_insight = daily_log.friction_insight or "Manual updates saved."
        daily_log.key_wins = list(daily_log.key_wins or [])[:3]

    await session.commit()
    refreshed_log = await fetch_log(session, payload.date)
    dashboard_stats = await compute_dashboard_stats(session, payload.date)
    return SubmitLogResponse(
        message="Log saved successfully.",
        daily_log=serialize_log(refreshed_log),
        dashboard_stats=dashboard_stats,
    )
