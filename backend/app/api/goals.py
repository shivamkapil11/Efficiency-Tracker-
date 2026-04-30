from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import db
from app.models import Goal
from app.schemas.goals import GoalCreate, GoalResponse, GoalUpdate


router = APIRouter(prefix="/goals", tags=["goals"])


@router.get("", response_model=list[GoalResponse])
async def list_goals(session: AsyncSession = Depends(db.get_session)) -> list[GoalResponse]:
    result = await session.execute(select(Goal).order_by(Goal.id))
    return list(result.scalars())


@router.post("", response_model=GoalResponse)
async def create_goal(payload: GoalCreate, session: AsyncSession = Depends(db.get_session)) -> GoalResponse:
    goal = Goal(**payload.model_dump())
    session.add(goal)
    await session.commit()
    await session.refresh(goal)
    return goal


@router.patch("/{goal_id}", response_model=GoalResponse)
async def update_goal(goal_id: int, payload: GoalUpdate, session: AsyncSession = Depends(db.get_session)) -> GoalResponse:
    goal = await session.get(Goal, goal_id)
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(goal, field, value)

    await session.commit()
    await session.refresh(goal)
    return goal
