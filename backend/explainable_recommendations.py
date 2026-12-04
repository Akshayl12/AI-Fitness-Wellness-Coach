
import os
import requests
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/features/explain", tags=["Explainable Recommendations"])
MODEL = os.getenv("OLLAMA_TEXT_MODEL", "qwen2.5:1.5b")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")


class ExplainRequest(BaseModel):
    recommendation: str = Field(min_length=2, max_length=1000)
    goal: str = Field(min_length=2, max_length=300)
    activity_level: str = "moderate"


@router.post("/")
def explain(data: ExplainRequest):
    prompt = f"""
Explain this recommendation without inventing personal information.

Recommendation: {data.recommendation}
User's stated goal: {data.goal}
Activity level supplied: {data.activity_level}

Provide:
- Why it may suit the stated goal
- Which supplied details influenced the explanation
- One uncertainty or limitation
- One practical next step

Do not diagnose or claim guaranteed results.
"""
    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={"model": MODEL, "prompt": prompt, "stream": False},
            timeout=90,
        )
        response.raise_for_status()
        return {"explanation": response.json().get("response", "").strip()}
    except requests.RequestException:
        raise HTTPException(status_code=503, detail="Local Ollama is unavailable.")
