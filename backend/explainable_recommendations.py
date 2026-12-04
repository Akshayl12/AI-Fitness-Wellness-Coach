
import os
import requests
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/features/explain", tags=["Explainable Recommendations"])

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "openai/gpt-oss-20b"


class ExplainRequest(BaseModel):
    recommendation: str = Field(min_length=2, max_length=1000)
    goal: str = Field(min_length=2, max_length=300)
    activity_level: str = "moderate"


@router.post("/")
def explain(data: ExplainRequest):
    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Groq API key is not configured."
        )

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
            GROQ_URL,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": MODEL,
                "messages": [
                    {"role": "user", "content": prompt}
                ],
                "temperature": 0.5,
                "max_completion_tokens": 1024,
            },
            timeout=90,
        )

        response.raise_for_status()

        explanation = response.json()["choices"][0]["message"]["content"].strip()

        return {"explanation": explanation}

    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Groq AI service is currently unavailable."
        )
