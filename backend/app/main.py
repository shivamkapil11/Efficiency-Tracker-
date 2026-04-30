from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from app.api.router import api_router
from app.core.config import get_settings
from app.db.base import Base
from app.db.session import db
from app.models import DailyLog, Goal, SettingsProfile, TimeBlock  # noqa: F401
from app.services.seed import ensure_seed_data
from app.services.seed_data import ANCHOR_DATE


async def migrate_existing_sqlite(connection) -> None:
    result = await connection.exec_driver_sql("PRAGMA table_info(settings_profile)")
    columns = {row[1] for row in result}
    if columns and "profile_name" not in columns:
        await connection.exec_driver_sql(
            "ALTER TABLE settings_profile ADD COLUMN profile_name VARCHAR(80) NOT NULL DEFAULT 'Shivam'"
        )


def create_app() -> FastAPI:
    settings = get_settings()
    db.init(settings.database_url)
    frontend_dist = Path(__file__).resolve().parents[2] / "frontend" / "dist"

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        async with db.engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
            await migrate_existing_sqlite(connection)
        async for session in db.get_session():
            await ensure_seed_data(session, ANCHOR_DATE)
            break
        yield

    app = FastAPI(title=settings.app_name, lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.allow_origin, "http://127.0.0.1:5173"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(api_router, prefix=settings.api_prefix)

    @app.get("/health")
    async def health() -> JSONResponse:
        return JSONResponse({"status": "ok"})

    if frontend_dist.exists():
        assets_dir = frontend_dist / "assets"
        if assets_dir.exists():
            app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

        @app.get("/{full_path:path}")
        async def serve_frontend(full_path: str = ""):
            requested = frontend_dist / full_path
            if full_path and requested.exists() and requested.is_file():
                return FileResponse(requested)
            return FileResponse(frontend_dist / "index.html")

    return app


app = create_app()
