from __future__ import annotations

from datetime import date

from pydantic import BaseModel, ConfigDict, Field


class GoalBase(BaseModel):
    title: str
    tag: str
    owner: str
    due_date: date | None = None
    progress: int = Field(ge=0, le=100)
    status: str


class GoalCreate(GoalBase):
    pass


class GoalUpdate(BaseModel):
    title: str | None = None
    tag: str | None = None
    owner: str | None = None
    due_date: date | None = None
    progress: int | None = Field(default=None, ge=0, le=100)
    status: str | None = None


class GoalResponse(GoalBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
