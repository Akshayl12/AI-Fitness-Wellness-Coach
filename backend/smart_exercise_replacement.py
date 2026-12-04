
import json
import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen2.5:1.5b"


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

    prompt = f"""
You are a careful, practical fitness coach.

Suggest 3 alternative exercises for the user's requested exercise.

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
- If the original exercise causes pain, advise stopping and choosing
  a comfortable alternative or consulting a qualified professional.
- Return valid JSON only, using this structure:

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
        "prompt": prompt,
        "stream": False,
        "format": "json",
    }

    try:
        response = requests.post(
            OLLAMA_URL,
            json=payload,
            timeout=120,
        )
        response.raise_for_status()
        result = response.json()
        output = json.loads(result["response"])

    except requests.RequestException as exc:
        raise RuntimeError(
            "Could not connect to Ollama. Make sure Ollama is running."
        ) from exc

    except (KeyError, ValueError, TypeError) as exc:
        raise RuntimeError(
            "The AI returned an invalid response. Please try again."
        ) from exc

    alternatives = output.get("alternatives")

    if not isinstance(alternatives, list) or not alternatives:
        raise RuntimeError(
            "The AI did not return exercise alternatives. Please try again."
        )

    return output
