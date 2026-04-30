from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import db
from app.models import SettingsProfile
from app.schemas.settings import SettingsResponse, SettingsUpdate


router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("", response_model=SettingsResponse)
async def get_settings(session: AsyncSession = Depends(db.get_session)) -> SettingsResponse:
    result = await session.execute(select(SettingsProfile).where(SettingsProfile.id == 1))
    return result.scalar_one()


@router.put("", response_model=SettingsResponse)
async def update_settings(payload: SettingsUpdate, session: AsyncSession = Depends(db.get_session)) -> SettingsResponse:
    result = await session.execute(select(SettingsProfile).where(SettingsProfile.id == 1))
    settings = result.scalar_one()
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(settings, field, value)
    await session.commit()
    await session.refresh(settings)
    return settings
