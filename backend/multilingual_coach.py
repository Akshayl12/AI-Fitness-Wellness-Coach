
import os
import requests
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field


router = APIRouter(
    prefix="/features/language",
    tags=["Multilingual Coach"],
)

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "openai/gpt-oss-20b"


class CoachRequest(BaseModel):
    message: str = Field(min_length=1, max_length=3000)
    language: str = "English"


@router.post("/")
def coach(data: CoachRequest):
    languages = {"English", "Hindi", "Kannada"}

    if data.language not in languages:
        raise HTTPException(
            status_code=400,
            detail="Choose English, Hindi, or Kannada.",
        )

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Groq API key is not configured.",
        )

    prompt = f"""
You are a friendly fitness and wellness coach.

Reply ONLY in {data.language}.
Use clear, natural, respectful language that is easy to understand.

If the selected language is Kannada, respond in Kannada script.
If the selected language is Hindi, respond in Devanagari script.

Do not diagnose illness, prescribe medication, or invent personal information.
For urgent or medical concerns, advise seeking qualified medical help.

User message:
{data.message}
"""

    payload = {
        "model": MODEL,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a helpful multilingual fitness and "
                    "wellness assistant. Follow the requested language."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
        "temperature": 0.5,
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

        reply = (
            result.get("choices", [{}])[0]
            .get("message", {})
            .get("content", "")
            .strip()
        )

        if not reply:
            raise HTTPException(
                status_code=502,
                detail="Groq returned an empty reply.",
            )

        return {
            "language": data.language,
            "reply": reply,
        }

    except requests.Timeout:
        raise HTTPException(
            status_code=504,
            detail="Groq took too long to respond. Please try again.",
        )

    except requests.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Groq returned an error while generating the reply.",
        )

    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Cannot connect to Groq AI service.",
        )

    except (ValueError, IndexError, KeyError, TypeError):
        raise HTTPException(
            status_code=502,
            detail="Groq returned an invalid response.",
        )
