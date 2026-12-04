
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/features/goal-gap", tags=["Goal Gap"])


class GoalRequest(BaseModel):
    goal_name: str = Field(min_length=1, max_length=200)
    current_value: float
    target_value: float
    unit: str = ""
    direction: str = "increase"


@router.post("/")
def goal_gap(data: GoalRequest):
    if data.direction not in ("increase", "decrease"):
        raise HTTPException(status_code=400, detail="Direction must be increase or decrease.")

    if data.direction == "increase":
        gap = max(0, data.target_value - data.current_value)
        progress = 100 if data.target_value <= 0 else min(
            100, max(0, data.current_value / data.target_value * 100)
        )
    else:
        gap = max(0, data.current_value - data.target_value)
        progress = 100 if data.current_value <= data.target_value else (
            max(0, min(100, data.target_value / data.current_value * 100))
            if data.current_value > 0 else 100
        )

    return {
        "goal_name": data.goal_name,
        "current_value": data.current_value,
        "target_value": data.target_value,
        "gap": round(gap, 2),
        "unit": data.unit,
        "progress_percent": round(progress, 1),
        "status": "Target reached" if gap == 0 else "In progress",
        "note": "This compares entered values; it does not predict future outcomes.",
    }
