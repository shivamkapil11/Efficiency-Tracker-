from __future__ import annotations

from datetime import date

from pydantic import BaseModel


class MessageResponse(BaseModel):
    message: str
    date: date | None = None
