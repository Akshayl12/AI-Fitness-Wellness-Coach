
import base64
import json
import os
from io import BytesIO

import requests
from PIL import Image


GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL_NAME = "qwen/qwen3.8-27b"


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

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError("GROQ_API_KEY is not configured.")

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

    if image_bytes:
        try:
            image = Image.open(BytesIO(image_bytes))
            image_format = image.format

            mime_types = {
                "JPEG": "image/jpeg",
                "PNG": "image/png",
                "WEBP": "image/webp",
                "GIF": "image/gif",
            }

            mime_type = mime_types.get(image_format)

            if not mime_type:
                raise ValueError("Unsupported food image format.")

            base64_image = base64.b64encode(image_bytes).decode("utf-8")

            user_content = [
                {"type": "text", "text": prompt},
                {
                    "type": "image_url",
                    "image_url": {
                        "url": f"data:{mime_type};base64,{base64_image}"
                    },
                },
            ]

        except Exception as exc:
            raise ValueError("Could not process the uploaded food image.") from exc

    else:
        user_content = prompt

    try:
        response = requests.post(
            GROQ_URL,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": MODEL_NAME,
                "messages": [
                    {"role": "user", "content": user_content}
                ],
                "temperature": 0.5,
                "max_completion_tokens": 4096,
                "response_format": {"type": "json_object"},
            },
            timeout=180,
        )

        response.raise_for_status()

        result = response.json()
        content = result["choices"][0]["message"]["content"]
        output = json.loads(content)

    except requests.RequestException as exc:
        raise RuntimeError(
            f"Groq recipe generation failed: {exc}"
        ) from exc

    except (KeyError, ValueError, TypeError) as exc:
        raise RuntimeError(
            "The AI returned an invalid recipe response. Please try again."
        ) from exc

    if not isinstance(output.get("recipes"), list):
        raise RuntimeError("The AI response did not contain a recipe list.")

    return output
