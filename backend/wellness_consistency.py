
from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/features/consistency", tags=["Wellness Consistency"])


class ConsistencyRequest(BaseModel):
    workouts_completed: int = Field(ge=0, le=1000)
    workouts_planned: int = Field(ge=0, le=1000)
    meals_logged: int = Field(ge=0, le=1000)
    meals_expected: int = Field(ge=0, le=1000)
    water_glasses: int = Field(ge=0, le=1000)
    water_goal_glasses: int = Field(ge=1, le=1000)
    checkins_completed: int = Field(ge=0, le=1000)
    checkins_expected: int = Field(ge=0, le=1000)


def percentage(done: int, target: int) -> float:
    if target == 0:
        return 100.0
    return round(min(100.0, done / target * 100), 1)


@router.post("/")
def calculate_consistency(data: ConsistencyRequest):
    scores = {
        "Workouts": percentage(data.workouts_completed, data.workouts_planned),
        "Meal logging": percentage(data.meals_logged, data.meals_expected),
        "Hydration": percentage(data.water_glasses, data.water_goal_glasses),
        "Check-ins": percentage(data.checkins_completed, data.checkins_expected),
    }

    overall = round(sum(scores.values()) / len(scores))

    return {
        "score": overall,
        "components": scores,
        "message": (
            "Excellent consistency!"
            if overall >= 80
            else "Good progress. Pick one small habit to improve."
            if overall >= 50
            else "Start small and focus on building a routine."
        ),
        "disclaimer": "This measures recorded habits, not health or fitness status.",
    }
