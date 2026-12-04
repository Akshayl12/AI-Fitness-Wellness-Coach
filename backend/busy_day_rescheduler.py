
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
import os
import requests

router = APIRouter(prefix="/features/rescheduler", tags=["Busy-Day Rescheduler"])

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
MODEL = os.getenv("OLLAMA_TEXT_MODEL", "qwen2.5:1.5b")


class RescheduleRequest(BaseModel):
    missed_workout: str = Field(min_length=2, max_length=300)
    reason: str = Field(default="Busy schedule", max_length=300)
    days_available: int = Field(default=3, ge=1, le=7)
    minutes_per_day: int = Field(default=20, ge=10, le=120)


@router.post("/")
def reschedule(data: RescheduleRequest):
    prompt = f"""
Create a realistic workout recovery schedule.

Missed workout: {data.missed_workout}
Reason: {data.reason}
Days available: {data.days_available}
Minutes per day: {data.minutes_per_day}

Return a clear day-by-day plan with warm-up, main exercise, and cooldown.
Do not double the workload to compensate for a missed workout.
Include rest or recovery when appropriate.
Keep the plan beginner-friendly and avoid medical claims.
"""
    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={"model": MODEL, "prompt": prompt, "stream": False},
            timeout=90,
        )
        response.raise_for_status()
        plan = response.json().get("response", "").strip()
        if not plan:
            raise HTTPException(status_code=502, detail="The AI returned an empty plan.")
        return {"plan": plan, "model": MODEL}
    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Ollama is unavailable. Start Ollama and check the configured model.",
        )
