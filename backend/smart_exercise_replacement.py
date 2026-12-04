
import os
import json
import requests

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL_NAME = "openai/gpt-oss-20b"


def recommend_exercise_replacements(
    exercise: str,
    equipment: str = "No equipment",
    space: str = "Small room",
    difficulty: str = "Beginner",
    preference: str = "General fitness",
) -> dict:
    """Recommend practical alternatives to an exercise."""

    if not exercise or not exercise.strip():
        raise ValueError("Please enter the exercise you want to replace.")

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError("Groq API key is not configured.")

    prompt = f"""
You are a careful, practical fitness coach.

Suggest exactly 3 suitable alternative exercises.

Exercise to replace: {exercise.strip()}
Available equipment: {equipment}
Available space: {space}
Fitness level: {difficulty}
User preference: {preference}

Rules:
- Recommend exactly 3 suitable alternatives.
- Respect available equipment and space.
- Match the user's fitness level and preference.
- Include clear instructions for each exercise.
- Include sets, reps or duration, and one useful form tip.
- Explain briefly why each alternative is suitable.
- Do not claim an alternative is completely injury-proof.
- If an exercise causes pain, advise stopping.
- Encourage professional guidance for persistent pain or limitations.
- Do not encourage exercising through pain.
- Return valid JSON only in this structure:

{{
  "alternatives": [
    {{
      "name": "Exercise name",
      "difficulty": "Beginner",
      "equipment": "None",
      "description": "Why this alternative is suitable",
      "instructions": ["Step 1", "Step 2", "Step 3"],
      "sets": 3,
      "reps": "8-12",
      "form_tip": "Keep your movement controlled"
    }}
  ]
}}
"""

    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a safe and practical fitness coach. "
                    "Return valid JSON without Markdown."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
        "temperature": 0.3,
        "max_completion_tokens": 2048,
        "response_format": {"type": "json_object"},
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

        content = (
            result.get("choices", [{}])[0]
            .get("message", {})
            .get("content", "")
        )

        output = json.loads(content)

    except requests.Timeout as exc:
        raise RuntimeError(
            "Groq took too long to respond. Please try again."
        ) from exc

    except requests.RequestException as exc:
        raise RuntimeError(
            "Could not connect to Groq AI service."
        ) from exc

    except (KeyError, ValueError, TypeError, IndexError) as exc:
        raise RuntimeError(
            "The AI returned an invalid response. Please try again."
        ) from exc

    alternatives = output.get("alternatives")

    if not isinstance(alternatives, list) or len(alternatives) != 3:
        raise RuntimeError(
            "The AI did not return exactly 3 exercise alternatives."
        )

    return output
