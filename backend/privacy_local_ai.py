
import os
import requests
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/features/privacy", tags=["Privacy"])
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
MODEL = os.getenv("OLLAMA_TEXT_MODEL", "qwen2.5:1.5b")


@router.get("/status")
def local_ai_status():
    try:
        response = requests.get(f"{OLLAMA_URL}/api/tags", timeout=5)
        response.raise_for_status()
        models = response.json().get("models", [])
        available = any(item.get("name", "").startswith(MODEL) for item in models)

        return {
            "ollama_reachable": True,
            "configured_model": MODEL,
            "model_available": available,
            "mode": "local" if available else "unavailable",
            "note": "This checks local Ollama only; it does not audit every app network request.",
        }
    except requests.RequestException:
        return {
            "ollama_reachable": False,
            "configured_model": MODEL,
            "model_available": False,
            "mode": "unavailable",
            "note": "Ollama could not be reached.",
        }


@router.get("/settings")
def privacy_settings():
    # Demonstration defaults only; no persistent settings are stored.
    return {
        "local_ai_preferred": True,
        "cloud_fallback_allowed": False,
        "settings_persisted": False,
        "note": "Connect these settings to authenticated persistent storage before production use.",
    }
