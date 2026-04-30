from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import db
from app.schemas.compare import CompareResponse
from app.schemas.dashboard import DashboardStatsResponse
from app.services.analytics import compute_compare, compute_dashboard_stats


router = APIRouter(tags=["dashboard"])


@router.get("/dashboard/stats", response_model=DashboardStatsResponse)
async def get_dashboard_stats(
    date: str = Query(..., description="Target date in YYYY-MM-DD format."),
    session: AsyncSession = Depends(db.get_session),
) -> DashboardStatsResponse:
    try:
        parsed_date = datetime.strptime(date, "%Y-%m-%d").date()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid date format, expected YYYY-MM-DD.") from exc

    stats = await compute_dashboard_stats(session, parsed_date)
    await session.commit()
    return stats


@router.get("/compare", response_model=CompareResponse)
async def compare_periods(
    anchor_date: str = Query(..., description="Anchor date in YYYY-MM-DD format."),
    period: str = Query(default="week"),
    session: AsyncSession = Depends(db.get_session),
) -> CompareResponse:
    try:
        parsed_date = datetime.strptime(anchor_date, "%Y-%m-%d").date()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid date format, expected YYYY-MM-DD.") from exc

    try:
        return await compute_compare(session, parsed_date, period=period)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
