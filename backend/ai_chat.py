
import requests

OLLAMA_URL = "http://127.0.0.1:11434/api/generate"
MODEL_NAME = "qwen2.5:1.5b"


def chat_with_ai(message: str, conversation_history: list | None = None):
    history = conversation_history or []

    conversation = "\n".join(
        f"{item['role'].capitalize()}: {item['content']}"
        for item in history[-10:]
        if item.get("role") in ("user", "assistant")
    )

    prompt = f"""
You are FitBuddy, a friendly, supportive AI fitness and wellness coach.
Speak naturally, warmly, and conversationally, like a helpful coach.
Answer the user's actual question, not a generic fitness script.
Keep replies clear and reasonably concise.
Ask a relevant follow-up question when useful.
Personalize advice using the available conversation context.
Never claim to be human or to have real-world experiences.
For medical concerns, avoid diagnosing and recommend qualified care when appropriate.

Previous conversation:
{conversation}

User: {message}
FitBuddy:
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
        },
        timeout=120,
    )
    response.raise_for_status()

    return response.json().get("response", "").strip()
