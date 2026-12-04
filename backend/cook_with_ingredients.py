import base64
import json

import requests


OLLAMA_URL = "http://localhost:11434/api/generate"
TEXT_MODEL = "qwen2.5:1.5b"
VISION_MODEL = "qwen2.5vl:3b"


def generate_recipes(
    ingredients: str,
    dietary_preference: str = "Any",
    max_cooking_time: int = 30,
    budget: float = 200,
    image_bytes: bytes | None = None,
) -> dict:
    """Generate practical recipes using ingredients supplied by the user."""

    ingredients = ingredients.strip()

    if not ingredients and not image_bytes:
        raise ValueError("Enter ingredients or upload a food photo.")

    if max_cooking_time < 1 or max_cooking_time > 300:
        raise ValueError("Cooking time must be between 1 and 300 minutes.")

    if budget < 0:
        raise ValueError("Budget cannot be negative.")

    prompt = f"""
You are a practical home-cooking assistant.

Suggest 3 recipes using the user's available ingredients.
Dietary preference: {dietary_preference}
Maximum cooking time: {max_cooking_time} minutes
Budget: approximately ₹{budget}
Ingredients entered by user: {ingredients or "Identify ingredients from the photo"}

Rules:
- Prefer the ingredients the user already has.
- Respect the dietary preference and cooking-time limit.
- Do not assume the user owns ingredients that were not listed or identified.
- List any additional ingredients separately.
- Give clear, numbered cooking steps.
- Estimate cost only; do not claim exact market prices.
- Do not invent precise nutrition values.
- Return valid JSON only, using this structure:
{{
  "recipes": [
    {{
      "name": "Recipe name",
      "description": "Short description",
      "cooking_time_minutes": 20,
      "ingredients": ["ingredient and quantity"],
      "additional_ingredients": ["optional extra ingredient"],
      "steps": ["Step 1", "Step 2"],
      "estimated_cost_inr": 50,
      "tips": ["Helpful tip"]
    }}
  ]
}}
"""

    payload = {
        "model": VISION_MODEL if image_bytes else TEXT_MODEL,
        "prompt": prompt,
        "stream": False,
        "format": "json",
    }

    if image_bytes:
        payload["images"] = [
            base64.b64encode(image_bytes).decode("utf-8")
        ]

    try:
        response = requests.post(
            OLLAMA_URL,
            json=payload,
            timeout=180,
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
            "The AI returned an invalid recipe response. Please try again."
        ) from exc

    if not isinstance(output.get("recipes"), list):
        raise RuntimeError("The AI response did not contain a recipe list.")

    return output