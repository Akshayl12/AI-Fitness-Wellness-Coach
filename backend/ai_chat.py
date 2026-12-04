
import os
import requests

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL_NAME = "openai/gpt-oss-20b"


def chat_with_ai(message: str, conversation_history: list | None = None):
    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError("GROQ_API_KEY is not configured")

    history = conversation_history or []

    messages = [
        {
            "role": "system",
            "content": (
                "You are FitBuddy, a friendly, supportive AI fitness and wellness coach. "
                "Speak naturally, warmly, and conversationally. "
                "Answer the user's actual question, not a generic fitness script. "
                "Keep replies clear and reasonably concise. "
                "Ask a relevant follow-up question when useful. "
                "Personalize advice using the available conversation context. "
                "Never claim to be human or to have real-world experiences. "
                "For medical concerns, avoid diagnosing and recommend qualified care when appropriate."
            ),
        }
    ]

    for item in history[-10:]:
        if item.get("role") in ("user", "assistant"):
            messages.append({
                "role": item["role"],
                "content": item["content"],
            })

    messages.append({
        "role": "user",
        "content": message,
    })

    response = requests.post(
        GROQ_URL,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        json={
            "model": MODEL_NAME,
            "messages": messages,
            "temperature": 0.7,
            "max_completion_tokens": 1024,
        },
        timeout=90,
    )

    response.raise_for_status()

    return response.json()["choices"][0]["message"]["content"].strip()
