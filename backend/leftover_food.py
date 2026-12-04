
import os
import requests
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field


router = APIRouter(
    prefix="/features/leftovers",
    tags=["Leftover Food"],
)

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "openai/gpt-oss-20b"


class LeftoverRequest(BaseModel):
    ingredients: list[str] = Field(min_length=1, max_length=30)
    dietary_preference: str = Field(
        default="No preference",
        max_length=200,
    )
    available_minutes: int = Field(
        default=20,
        ge=5,
        le=180,
    )


@router.post("/")
def ideas(data: LeftoverRequest):
    ingredients = [
        item.strip()[:100]
        for item in data.ingredients
        if item.strip()
    ]

    if not ingredients:
        raise HTTPException(
            status_code=400,
            detail="Enter at least one ingredient.",
        )

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Groq API key is not configured.",
        )

    prompt = f"""
Suggest two practical meal ideas using these ingredients:
{", ".join(ingredients)}

Dietary preference: {data.dietary_preference}
Available time: {data.available_minutes} minutes.

For each idea include:
- Meal name
- Ingredients
- Preparation steps
- Approximate preparation time

Food safety instructions:
- Do not claim that food is safe merely because it smells normal.
- Mention that storage history matters.
- Advise discarding food with uncertain storage or unsafe handling.
- Do not invent precise nutrition values.
- Keep the suggestions practical and easy to follow.
"""

    payload = {
        "model": MODEL,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a helpful cooking assistant. "
                    "Give clear, practical and safe recipe suggestions."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
        "temperature": 0.7,
        "max_completion_tokens": 2048,
    }

    try:
        response = requests.post(
            GROQ_URL,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=90,
        )

        response.raise_for_status()

        result = response.json()

        answer = (
            result.get("choices", [{}])[0]
            .get("message", {})
            .get("content", "")
            .strip()
        )

        if not answer:
            raise HTTPException(
                status_code=502,
                detail="Groq returned an empty response.",
            )

        return {"ideas": answer}

    except requests.Timeout:
        raise HTTPException(
            status_code=504,
            detail="Recipe generation timed out. Please try again.",
        )

    except requests.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Groq returned an error while generating recipes.",
        )

    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Cannot connect to Groq AI service.",
        )
