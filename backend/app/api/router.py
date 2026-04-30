from fastapi import APIRouter

from app.api.dashboard import router as dashboard_router
from app.api.goals import router as goals_router
from app.api.logs import router as logs_router
from app.api.settings import router as settings_router


api_router = APIRouter()
api_router.include_router(logs_router)
api_router.include_router(dashboard_router)
api_router.include_router(goals_router)
api_router.include_router(settings_router)
