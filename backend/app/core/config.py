from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="EET_", extra="ignore")

    app_name: str = "Executive Efficiency Tracker API"
    api_prefix: str = "/api/v1"
    database_url: str = f"sqlite+aiosqlite:///{(BASE_DIR / 'data' / 'executive_tracker.db').as_posix()}"
    allow_origin: str = "http://localhost:5173"
    llm_provider: str | None = None
    llm_api_key: str | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings()
