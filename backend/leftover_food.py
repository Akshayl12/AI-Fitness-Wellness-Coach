
import os
import requests
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/features/leftovers", tags=["Leftover Food"])
MODEL = os.getenv("OLLAMA_TEXT_MODEL", "qwen2.5:1.5b")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")


class LeftoverRequest(BaseModel):
    ingredients: list[str] = Field(min_length=1, max_length=30)
    dietary_preference: str = Field(default="No preference", max_length=200)
    available_minutes: int = Field(default=20, ge=5, le=180)


@router.post("/")
def ideas(data: LeftoverRequest):
    ingredients = [item.strip()[:100] for item in data.ingredients if item.strip()]
    if not ingredients:
        raise HTTPException(status_code=400, detail="Enter at least one ingredient.")

    prompt = f"""
Suggest two practical meal ideas using these ingredients:
{", ".join(ingredients)}

Dietary preference: {data.dietary_preference}
Available time: {data.available_minutes} minutes.

For each idea include ingredients, preparation steps, and approximate time.
Do not claim that food is safe merely because it smells normal.
Mention that storage history matters; discard food with uncertain storage
or unsafe handling. Do not invent precise nutrition values.
"""
    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={"model": MODEL, "prompt": prompt, "stream": False},
            timeout=90,
        )
        response.raise_for_status()
        return {"ideas": response.json().get("response", "").strip()}
    except requests.RequestException:
        raise HTTPException(status_code=503, detail="Local Ollama is unavailable.")
