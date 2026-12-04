
import os
import requests
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/features/language", tags=["Multilingual Coach"])

MODEL = os.getenv("OLLAMA_TEXT_MODEL", "qwen2.5:1.5b")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")


class CoachRequest(BaseModel):
    message: str = Field(min_length=1, max_length=3000)
    language: str = "English"


@router.post("/")
def coach(data: CoachRequest):
    languages = {"English", "Hindi", "Kannada"}

    if data.language not in languages:
        raise HTTPException(
            status_code=400,
            detail="Choose English, Hindi, or Kannada."
        )

    prompt = f"""
You are a friendly fitness and wellness coach.
Reply in {data.language}, using clear and respectful language.
Do not diagnose illness, prescribe medication, or invent personal information.
For urgent or medical concerns, advise seeking qualified medical help.

User message:
{data.message}
"""

    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": MODEL,
                "prompt": prompt,
                "stream": False
            },
            timeout=120,
        )

        if not response.ok:
            raise HTTPException(
                status_code=502,
                detail=f"Ollama returned HTTP {response.status_code}: "
                       f"{response.text[:500]}"
            )

        result = response.json()
        reply = result.get("response", "").strip()

        if not reply:
            raise HTTPException(
                status_code=502,
                detail="Ollama returned an empty reply."
            )

        return {
            "language": data.language,
            "reply": reply,
        }

    except requests.ConnectionError:
        raise HTTPException(
            status_code=503,
            detail=f"Cannot connect to Ollama at {OLLAMA_URL}. "
                   "Check that Ollama is running."
        )

    except requests.Timeout:
        raise HTTPException(
            status_code=504,
            detail="Ollama took too long to respond. Try again."
        )

    except requests.RequestException as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Ollama request failed: {str(exc)[:300]}"
        )

    except ValueError:
        raise HTTPException(
            status_code=502,
            detail="Ollama returned an invalid response."
        )
