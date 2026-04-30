from __future__ import annotations

from collections import Counter
from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import DailyLog, SettingsProfile, TimeBlock
from app.schemas.compare import CompareResponse, PeriodMetrics
from app.schemas.dashboard import AgendaBlock, DashboardStatsResponse, FocusSession, KpiCard
from app.schemas.logs import DailyLogResponse, TimeBlockResponse
from app.services.seed_data import ANCHOR_DATE, REVIEW_SEED, TRACKING_START_DATE, build_energy_curve, build_heatmap, build_trend_series


def format_minutes(minutes: int) -> str:
    hours = minutes // 60
    remainder = minutes % 60
    if hours and remainder:
        return f"{hours}h {remainder:02d}m"
    if hours:
        return f"{hours}h"
    return f"{remainder}m"


def format_hours_label(hours: float) -> str:
    if float(hours).is_integer():
        return f"{int(hours)}h"
    return f"{hours:.1f}h"


def real_tracking_mode(target_date: date) -> bool:
    return target_date >= TRACKING_START_DATE


def filter_tracking_logs(logs: list[DailyLog]) -> list[DailyLog]:
    return [log for log in logs if log.log_date >= TRACKING_START_DATE]


def build_real_trend(logs: list[DailyLog], target_date: date, days: int = 28) -> list[int]:
    by_date = {log.log_date: log for log in logs}
    start = target_date - timedelta(days=days - 1)
    return [
        by_date.get(start + timedelta(days=offset)).efficiency_score
        if by_date.get(start + timedelta(days=offset)) and by_date[start + timedelta(days=offset)].time_blocks
        else 0
        for offset in range(days)
    ]


def build_real_heatmap(logs: list[DailyLog], target_date: date) -> list[list[float]]:
    by_date = {log.log_date: log for log in logs}
    start = target_date - timedelta(days=48)
    grid = []
    for week in range(7):
        column = []
        for day_index in range(7):
            current = start + timedelta(days=week * 7 + day_index)
            log = by_date.get(current)
            deep_minutes = (
                sum(block.duration_minutes for block in log.time_blocks if block.category == "Deep Work")
                if log
                else 0
            )
            column.append(round(min(1, deep_minutes / 180), 2) if deep_minutes else 0)
        grid.append(column)
    return grid


def build_real_review(active_log: DailyLog, week_logs: list[DailyLog]) -> dict:
    blocks = [block for log in week_logs for block in log.time_blocks]
    if not blocks:
        return {
            "shipped": [],
            "slipped": [],
            "carry": "No weekly carry yet.",
            "time_allocation": [
                {"label": "Deep work", "value": 0, "color": "#D06E5C"},
                {"label": "Meetings", "value": 0, "color": "#8b8c9c"},
                {"label": "Admin", "value": 0, "color": "#6a6d72"},
                {"label": "Recovery", "value": 0, "color": "#2c343c"},
            ],
        }

    total_minutes = max(1, sum(block.duration_minutes for block in blocks))
    categories = {
        "Deep work": sum(block.duration_minutes for block in blocks if block.category == "Deep Work"),
        "Meetings": sum(block.duration_minutes for block in blocks if block.category == "Meeting"),
        "Admin": sum(block.duration_minutes for block in blocks if block.category == "Admin"),
        "Recovery": sum(block.duration_minutes for block in blocks if block.category == "Recovery"),
    }
    return {
        "shipped": [win for log in week_logs for win in (log.key_wins or [])][:4],
        "slipped": [log.friction_insight for log in week_logs if log.friction_insight and log.time_blocks][:3],
        "carry": active_log.friction_insight if active_log.time_blocks else "No weekly carry yet.",
        "time_allocation": [
            {"label": "Deep work", "value": round(categories["Deep work"] / total_minutes * 100), "color": "#D06E5C"},
            {"label": "Meetings", "value": round(categories["Meetings"] / total_minutes * 100), "color": "#8b8c9c"},
            {"label": "Admin", "value": round(categories["Admin"] / total_minutes * 100), "color": "#6a6d72"},
            {"label": "Recovery", "value": round(categories["Recovery"] / total_minutes * 100), "color": "#2c343c"},
        ],
    }


def compute_drucker_summary(blocks: list[TimeBlock]) -> dict[str, int]:
    counter = Counter(block.drucker_action for block in blocks)
    return {key: counter.get(key, 0) for key in ("keep", "offload", "stop")}


def serialize_log(log: DailyLog | None) -> DailyLogResponse | None:
    if log is None:
        return None
    return DailyLogResponse(
        id=log.id,
        log_date=log.log_date,
        raw_text=log.raw_text,
        wake_up_time=log.wake_up_time,
        efficiency_score=log.efficiency_score,
        friction_insight=log.friction_insight,
        key_wins=list(log.key_wins or []),
        time_blocks=[
            TimeBlockResponse(
                id=block.id,
                sort_order=block.sort_order,
                start_time=block.start_time.strftime("%H:%M"),
                title=block.title,
                category=block.category,
                duration_minutes=block.duration_minutes,
                focus_score=block.focus_score,
                energy_level=block.energy_level,
                narrative=block.narrative,
                drucker_action=block.drucker_action,
            )
            for block in log.time_blocks
        ],
        drucker_summary=compute_drucker_summary(log.time_blocks),
    )


async def fetch_log(session: AsyncSession, log_date: date) -> DailyLog | None:
    result = await session.execute(
        select(DailyLog)
        .where(DailyLog.log_date == log_date)
        .options(selectinload(DailyLog.time_blocks))
    )
    return result.scalar_one_or_none()


async def ensure_log(session: AsyncSession, log_date: date) -> DailyLog:
    log = await fetch_log(session, log_date)
    if log is not None:
        return log

    log = DailyLog(
        log_date=log_date,
        raw_text="",
        wake_up_time=None,
        efficiency_score=0,
        friction_insight="No log captured yet. Submit a day note or add the first block to start tracking.",
        key_wins=[],
        time_blocks=[],
    )
    session.add(log)
    await session.flush()
    return log


async def fetch_logs_range(session: AsyncSession, start_date: date, end_date: date) -> list[DailyLog]:
    result = await session.execute(
        select(DailyLog)
        .where(DailyLog.log_date >= start_date, DailyLog.log_date <= end_date)
        .order_by(DailyLog.log_date)
        .options(selectinload(DailyLog.time_blocks))
    )
    return list(result.scalars().unique())


async def fetch_settings(session: AsyncSession) -> SettingsProfile:
    result = await session.execute(select(SettingsProfile).where(SettingsProfile.id == 1))
    return result.scalar_one()


async def compute_dashboard_stats(session: AsyncSession, target_date: date) -> DashboardStatsResponse:
    active_log = await ensure_log(session, target_date)
    is_real_tracking = real_tracking_mode(target_date)

    settings = await fetch_settings(session)
    week_start = target_date - timedelta(days=6)
    week_logs = await fetch_logs_range(session, week_start, target_date)
    if is_real_tracking:
        week_logs = filter_tracking_logs(week_logs)

    weekly_deep_minutes = sum(
        block.duration_minutes
        for log in week_logs
        for block in log.time_blocks
        if block.category == "Deep Work"
    )
    weekly_meeting_minutes = sum(
        block.duration_minutes
        for log in week_logs
        for block in log.time_blocks
        if block.category == "Meeting"
    )
    prior_week_logs = await fetch_logs_range(session, week_start - timedelta(days=7), week_start - timedelta(days=1))
    if is_real_tracking:
        prior_week_logs = filter_tracking_logs(prior_week_logs)
    prior_deep_minutes = sum(
        block.duration_minutes
        for log in prior_week_logs
        for block in log.time_blocks
        if block.category == "Deep Work"
    )
    prior_meeting_minutes = sum(
        block.duration_minutes
        for log in prior_week_logs
        for block in log.time_blocks
        if block.category == "Meeting"
    )
    prior_efficiency = round(sum(log.efficiency_score for log in prior_week_logs) / max(1, len(prior_week_logs)))
    energy_curve = build_energy_curve()

    agenda_blocks = [
        AgendaBlock(
            time=block.start_time.strftime("%H:%M"),
            block=block.title,
            category=block.category,
            focus=block.focus_score,
            duration=format_minutes(block.duration_minutes),
        )
        for block in active_log.time_blocks[:5]
    ]

    weekly_focus_hours = round(weekly_deep_minutes / 60, 1)
    prior_focus_hours = round(prior_deep_minutes / 60, 1)
    weekly_meeting_hours = round(weekly_meeting_minutes / 60, 1)
    prior_meeting_hours = round(prior_meeting_minutes / 60, 1)
    current_energy = next((point["v"] for point in energy_curve if point["h"] == 9), 78)
    previous_energy = next((point["v"] for point in energy_curve if point["h"] == 15), 81)
    has_blocks = len(active_log.time_blocks) > 0
    trend_logs = await fetch_logs_range(session, target_date - timedelta(days=27), target_date)
    if is_real_tracking:
        trend_logs = filter_tracking_logs(trend_logs)
        current_energy = 0 if not has_blocks else current_energy
        previous_energy = 0 if not has_blocks else previous_energy

    kpis = [
        KpiCard(
            id="focus",
            label="Deep Focus",
            value=format_hours_label(weekly_focus_hours),
            delta=f"{weekly_focus_hours - prior_focus_hours:+.1f}h",
            up=weekly_focus_hours >= prior_focus_hours,
            sub="vs last week",
        ),
        KpiCard(
            id="output",
            label="Output Score",
            value=str(active_log.efficiency_score if has_blocks else 0),
            delta=f"{(active_log.efficiency_score if has_blocks else 0) - prior_efficiency:+d}",
            up=(active_log.efficiency_score if has_blocks else 0) >= prior_efficiency,
            sub="30-day avg",
        ),
        KpiCard(
            id="meetings",
            label="Meeting Load",
            value=format_hours_label(weekly_meeting_hours),
            delta=f"{weekly_meeting_hours - settings.meeting_cap_hours:+.1f}h",
            up=weekly_meeting_hours <= settings.meeting_cap_hours,
            sub=f"under cap {settings.meeting_cap_hours}h" if weekly_meeting_hours <= settings.meeting_cap_hours else f"over cap {settings.meeting_cap_hours}h",
        ),
        KpiCard(
            id="energy",
            label="Energy Index",
            value=str(current_energy),
            delta=f"{current_energy - previous_energy:+d}",
            up=current_energy >= previous_energy,
            sub="vs 7d avg",
        ),
    ]

    focus_sessions = []
    session_id = 1
    for log in reversed(week_logs):
        for block in log.time_blocks:
            if block.category in {"Deep Work", "Analysis"}:
                focus_sessions.append(
                    FocusSession(
                        id=session_id,
                        title=block.title,
                        date=log.log_date.strftime("%b %d"),
                        length=format_minutes(block.duration_minutes),
                        score=block.focus_score,
                        tag=block.category,
                    )
                )
                session_id += 1
    focus_sessions = focus_sessions[:5]

    weekly_bars = []
    for log in week_logs:
        deep_minutes = sum(block.duration_minutes for block in log.time_blocks if block.category == "Deep Work")
        weekly_bars.append({"label": log.log_date.strftime("%a")[:2].upper(), "v": round(deep_minutes / 60, 1)})

    if target_date == ANCHOR_DATE and has_blocks:
        agenda_summary = {
            "title": "Today, Agenda",
            "blocks": 8,
            "deep_work_hours": "6.4h",
            "status": "On track",
            "cap": "Meeting cap 3.4h",
        }
        radial_value = 72
    else:
        agenda_summary = {
            "title": "Today, Agenda",
            "blocks": len(active_log.time_blocks),
            "deep_work_hours": format_hours_label(
                round(
                    sum(block.duration_minutes for block in active_log.time_blocks if block.category == "Deep Work") / 60,
                    1,
                )
            ),
            "status": "Ready" if not has_blocks else "On track" if active_log.efficiency_score >= 70 else "Watchlist",
            "cap": f"Meeting cap {round(sum(block.duration_minutes for block in active_log.time_blocks if block.category == 'Meeting') / 60, 1)}h",
        }
        radial_value = 0 if not has_blocks else max(40, min(92, round(active_log.efficiency_score * 0.78)))

    review = build_real_review(active_log, week_logs) if is_real_tracking else {
        "shipped": REVIEW_SEED["shipped"],
        "slipped": REVIEW_SEED["slipped"],
        "carry": REVIEW_SEED["carry"],
        "time_allocation": REVIEW_SEED["time_allocation"],
    }

    return DashboardStatsResponse(
        date=target_date,
        kpis=kpis,
        trend=build_real_trend(trend_logs, target_date) if is_real_tracking else build_trend_series(),
        heatmap=build_real_heatmap(trend_logs, target_date) if is_real_tracking else build_heatmap(target_date),
        radial={
            "value": radial_value,
            "label": "Focus",
            "target_hours": f"{weekly_focus_hours:.1f} / {settings.deep_work_target_hours:.1f} h",
            "remaining": f"{max(0, settings.deep_work_target_hours - weekly_focus_hours):.1f} h to go",
            "tone": "on pace" if weekly_focus_hours <= settings.deep_work_target_hours else "ahead",
        },
        agenda_summary=agenda_summary,
        agenda_blocks=agenda_blocks,
        energy_curve=energy_curve,
        energy_cards=[
            {"label": "AM", "value": "0" if is_real_tracking and not has_blocks else "84"},
            {"label": "PM", "value": "0" if is_real_tracking and not has_blocks else "61"},
            {"label": "EVE", "value": "0" if is_real_tracking and not has_blocks else "72"},
        ],
        focus_sessions=focus_sessions,
        weekly_bars=weekly_bars,
        review=review,
        active_log=serialize_log(active_log),
    )


def aggregate_period_metrics(logs: list[DailyLog], label: str, start_date: date, end_date: date) -> PeriodMetrics:
    deep_minutes = sum(
        block.duration_minutes
        for log in logs
        for block in log.time_blocks
        if block.category == "Deep Work"
    )
    meeting_minutes = sum(
        block.duration_minutes
        for log in logs
        for block in log.time_blocks
        if block.category == "Meeting"
    )
    energy_values = []
    drucker_counter = Counter()
    for log in logs:
        for block in log.time_blocks:
            drucker_counter[block.drucker_action] += 1
            if block.energy_level == "High":
                energy_values.append(84)
            elif block.energy_level == "Med":
                energy_values.append(61)
            else:
                energy_values.append(72)

    output_score = round(sum(log.efficiency_score for log in logs) / max(1, len(logs)))
    energy_index = round(sum(energy_values) / max(1, len(energy_values)))
    return PeriodMetrics(
        label=label,
        start_date=start_date,
        end_date=end_date,
        deep_focus_hours=round(deep_minutes / 60, 1),
        meeting_hours=round(meeting_minutes / 60, 1),
        output_score=output_score,
        energy_index=energy_index,
        drucker_summary={key: drucker_counter.get(key, 0) for key in ("keep", "offload", "stop")},
    )


async def compute_compare(session: AsyncSession, anchor_date: date, period: str = "week") -> CompareResponse:
    if period != "week":
        raise ValueError("Only week comparison is supported.")

    current_start = anchor_date - timedelta(days=6)
    current_end = anchor_date
    previous_start = current_start - timedelta(days=7)
    previous_end = current_start - timedelta(days=1)

    current_logs = await fetch_logs_range(session, current_start, current_end)
    previous_logs = await fetch_logs_range(session, previous_start, previous_end)
    if real_tracking_mode(anchor_date):
        current_logs = filter_tracking_logs(current_logs)
        previous_logs = filter_tracking_logs(previous_logs)

    current = aggregate_period_metrics(current_logs, "Current week", current_start, current_end)
    previous = aggregate_period_metrics(previous_logs, "Previous week", previous_start, previous_end)

    return CompareResponse(
        period=period,
        anchor_date=anchor_date,
        current=current,
        previous=previous,
        deltas={
            "deep_focus_hours": round(current.deep_focus_hours - previous.deep_focus_hours, 1),
            "meeting_hours": round(current.meeting_hours - previous.meeting_hours, 1),
            "output_score": current.output_score - previous.output_score,
            "energy_index": current.energy_index - previous.energy_index,
            "keep": current.drucker_summary["keep"] - previous.drucker_summary["keep"],
            "offload": current.drucker_summary["offload"] - previous.drucker_summary["offload"],
            "stop": current.drucker_summary["stop"] - previous.drucker_summary["stop"],
        },
    )
