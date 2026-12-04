
from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/features/hydration", tags=["Hydration"])


class HydrationRequest(BaseModel):
    water_ml_today: int = Field(ge=0, le=20000)
    goal_ml: int = Field(gt=0, le=20000)
    waking_hours_remaining: int = Field(ge=0, le=18)


@router.post("/")
def hydration(data: HydrationRequest):
    remaining = max(0, data.goal_ml - data.water_ml_today)
    hours = data.waking_hours_remaining

    if remaining == 0:
        advice = "You have reached your entered goal. Drink according to thirst."
        reminders = []
    elif hours == 0:
        advice = "Do not force extra water before sleep to meet a target."
        reminders = []
    else:
        interval = max(1, hours)
        per_reminder = round(remaining / interval)
        reminders = [
            {
                "hour_from_now": hour,
                "suggested_ml": per_reminder,
            }
            for hour in range(1, hours + 1)
        ]
        advice = "Spread intake across waking hours; adjust for thirst and activity."

    return {
        "remaining_ml": remaining,
        "reminders": reminders,
        "advice": advice,
        "note": "This is a planning estimate, not a medical fluid prescription.",
    }
