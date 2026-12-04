
import os
from fastapi import APIRouter

router = APIRouter(
    prefix="/features/privacy",
    tags=["Privacy"],
)

GROQ_URL = "https://api.groq.com/openai/v1"
MODEL = "openai/gpt-oss-20b"


@router.get("/status")
def local_ai_status():
    api_key = os.getenv("GROQ_API_KEY")

    configured = bool(api_key)

    return {
        "groq_configured": configured,
        "configured_model": MODEL,
        "model_available": configured,
        "mode": "cloud" if configured else "unavailable",
        "note": (
            "Groq cloud AI is configured. User prompts sent to "
            "this service are processed by the cloud provider."
            if configured
            else "Groq API key is not configured."
        ),
    }


@router.get("/settings")
def privacy_settings():
    return {
        "local_ai_preferred": False,
        "cloud_fallback_allowed": True,
        "settings_persisted": False,
        "ai_provider": "Groq",
        "note": (
            "AI requests use Groq cloud services. "
            "Do not send sensitive personal information."
        ),
    }
