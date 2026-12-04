
import base64
import io
import json
import os
import re

import httpx
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.security import OAuth2PasswordBearer
from PIL import Image, UnidentifiedImageError
from sqlalchemy.orm import Session

from database import get_db
from models import FoodLog, User
from security import decode_access_token


router = APIRouter(
    prefix="/food-scanner",
    tags=["AI Food Scanner"],
)

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
VISION_MODEL = "qwen/qwen3.8-27b"
MAX_IMAGE_BYTES = 8 * 1024 * 1024

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")


def get_scanner_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    payload = decode_access_token(token)

    if not payload:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired login token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    subject = payload.get("sub")

    if not subject:
        raise HTTPException(
            status_code=401,
            detail="Invalid login token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.query(User).filter(
        User.email == str(subject)
    ).first()

    if user is None and str(subject).isdigit():
        user = db.query(User).filter(
            User.id == int(subject)
        ).first()

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User account not found. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user


def parse_nutrition_number(value):
    """Parse a valid non-negative numeric value."""
    if isinstance(value, bool) or value is None:
        return None

    try:
        number = float(value)

        if 0 <= number < 1_000_000:
            return round(number, 2)

    except (TypeError, ValueError, OverflowError):
        pass

    return None


def number_or_zero(value) -> float:
    """Return a safe numeric value for database fields."""
    number = parse_nutrition_number(value)
    return number if number is not None else 0.0


def first_valid_number(data, *keys):
    """Read the first usable value from alternate field names."""
    if not isinstance(data, dict):
        return None

    for key in keys:
        number = parse_nutrition_number(data.get(key))

        if number is not None:
            return number

    return None


def clean_text(value, default="", limit=2000):
    """Convert text safely and enforce a maximum length."""
    if value is None:
        return default

    if isinstance(value, (dict, list)):
        value = json.dumps(value, ensure_ascii=False)

    return str(value)[:limit]


def extract_json(response_text):
    """Parse JSON returned by Groq, including fenced JSON."""
    if not isinstance(response_text, str) or not response_text.strip():
        raise ValueError("Groq returned an empty response.")

    response_text = response_text.strip()

    response_text = re.sub(
        r"^```(?:json)?\s*|\s*```$",
        "",
        response_text,
        flags=re.IGNORECASE,
    ).strip()

    try:
        result = json.loads(response_text)
    except json.JSONDecodeError:
        match = re.search(
            r"\{.*\}",
            response_text,
            re.DOTALL,
        )

        if not match:
            raise ValueError("Missing JSON response.")

        result = json.loads(match.group(0))

    if not isinstance(result, dict):
        raise ValueError("Unexpected response format.")

    return result


def normalize_foods(foods):
    """Normalize the individual food entries returned by the model."""
    if not isinstance(foods, list):
        return []

    clean_foods = []

    for food in foods:
        if not isinstance(food, dict):
            continue

        name = clean_text(
            food.get("name")
            or food.get("food_name")
            or food.get("item"),
            default="Unknown food",
            limit=150,
        )

        portion = clean_text(
            food.get("estimated_portion")
            or food.get("portion")
            or food.get("serving_size"),
            default="Not specified",
            limit=100,
        )

        calories = first_valid_number(
            food, "calories_kcal", "calories", "kcal"
        )

        protein = first_valid_number(
            food, "protein_g", "protein"
        )

        carbs = first_valid_number(
            food,
            "carbs_g",
            "carbohydrates_g",
            "carbs",
            "carbohydrates",
        )

        fat = first_valid_number(
            food, "fat_g", "fat"
        )

        clean_foods.append({
            "name": name,
            "estimated_portion": portion,
            "calories_kcal": calories if calories is not None else 0.0,
            "protein_g": protein if protein is not None else 0.0,
            "carbs_g": carbs if carbs is not None else 0.0,
            "fat_g": fat if fat is not None else 0.0,
        })

    return clean_foods


def calculate_totals(clean_foods):
    """Calculate totals from the normalized food breakdown."""
    return {
        "total_calories_kcal": round(
            sum(food["calories_kcal"] for food in clean_foods), 2
        ),
        "total_protein_g": round(
            sum(food["protein_g"] for food in clean_foods), 2
        ),
        "total_carbs_g": round(
            sum(food["carbs_g"] for food in clean_foods), 2
        ),
        "total_fat_g": round(
            sum(food["fat_g"] for food in clean_foods), 2
        ),
    }


@router.post("/analyze")
async def analyze_food(
    file: UploadFile = File(...),
    current_user: User = Depends(get_scanner_user),
    db: Session = Depends(get_db),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Upload a JPG, PNG, or WebP image.",
        )

    raw_image = await file.read()

    if not raw_image:
        raise HTTPException(
            status_code=400,
            detail="The uploaded image is empty.",
        )

    if len(raw_image) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Image must be smaller than 8 MB.",
        )

    try:
        with Image.open(io.BytesIO(raw_image)) as img:
            img.verify()

        with Image.open(io.BytesIO(raw_image)) as img:
            img = img.convert("RGB")
            img.thumbnail((1280, 1280))

            buffer = io.BytesIO()
            img.save(buffer, format="JPEG", quality=85)

            image_data = base64.b64encode(
                buffer.getvalue()
            ).decode("utf-8")

    except (UnidentifiedImageError, OSError, ValueError):
        raise HTTPException(
            status_code=400,
            detail="Unable to read the image. Try another photo.",
        )

    prompt = """
You are an Indian food identification and nutrition estimation assistant.

Inspect the supplied image carefully. Identify the visible foods and
estimate their nutrition using common serving sizes.

Return ONLY valid JSON in exactly this structure:
{
  "meal_name": "Rice Idli with Chutney and Sambar",
  "foods": [
    {
      "name": "Rice Idli",
      "estimated_portion": "3 medium pieces",
      "calories_kcal": 180,
      "protein_g": 6,
      "carbs_g": 36,
      "fat_g": 1
    },
    {
      "name": "Chutney",
      "estimated_portion": "small bowl",
      "calories_kcal": 80,
      "protein_g": 2,
      "carbs_g": 5,
      "fat_g": 6
    },
    {
      "name": "Sambar",
      "estimated_portion": "small bowl",
      "calories_kcal": 70,
      "protein_g": 4,
      "carbs_g": 10,
      "fat_g": 2
    }
  ],
  "confidence": "medium",
  "notes": "Nutrition and portions are estimates.",
  "nutrition_tip": "Include a variety of protein sources in your diet."
}

The foods and numbers above are EXAMPLES of the required format.
Do not copy these example values automatically. Estimate the actual
food and portion sizes visible in the supplied image.

Rules:
- Recognize common Indian foods when reasonably visible.
- Estimate nutrition separately for every identified food.
- Use numeric values for calories_kcal, protein_g, carbs_g and fat_g.
- Do not use strings such as "unknown" for nutrition values.
- Do not return zero nutrition for recognizable food merely because
  the exact weight or recipe is unknown.
- Use realistic approximate values for the estimated portion.
- Do not invent food items that are not reasonably visible.
- If no food is visible, return an empty foods list.
- Confidence must be low, medium, or high.
- State uncertainty in notes when portions or ingredients are unclear.
- Do not provide medical diagnoses.
- Do not include Markdown or text outside the JSON object.
"""

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Groq API key is not configured.",
        )

    payload = {
        "model": VISION_MODEL,
        "messages": [
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": prompt,
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{image_data}",
                        },
                    },
                ],
            }
        ],
        "temperature": 0.1,
        "max_completion_tokens": 4096,
        "response_format": {
            "type": "json_object"
        },
    }

    try:
        async with httpx.AsyncClient(timeout=180.0) as client:
            response = await client.post(
                GROQ_URL,
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
            response.raise_for_status()
            ai_response = response.json()

    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail="Cannot connect to Groq AI service.",
        )

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="Food analysis timed out. Please try again.",
        )

    except httpx.HTTPStatusError:
        raise HTTPException(
            status_code=502,
            detail="Groq returned an error during food analysis.",
        )

    except (ValueError, KeyError):
        raise HTTPException(
            status_code=502,
            detail="Could not read Groq's response.",
        )

    try:
        response_text = (
            ai_response.get("choices", [{}])[0]
            .get("message", {})
            .get("content", "")
        )

        result = extract_json(response_text)

    except (ValueError, json.JSONDecodeError, TypeError, IndexError):
        raise HTTPException(
            status_code=502,
            detail="The AI returned an invalid result. Try again.",
        )

    clean_foods = normalize_foods(result.get("foods", []))
    totals = calculate_totals(clean_foods)

    confidence = clean_text(
        result.get("confidence"),
        default="low",
        limit=20,
    ).lower()

    if confidence not in {"low", "medium", "high"}:
        confidence = "low"

    meal_name = clean_text(
        result.get("meal_name"),
        default="Meal analysis",
        limit=200,
    )

    notes = clean_text(
        result.get("notes"),
        default="Nutrition and portion sizes are estimates.",
        limit=2000,
    )

    nutrition_tip = clean_text(
        result.get("nutrition_tip"),
        default="Aim for a balanced variety of foods.",
        limit=2000,
    )

    if clean_foods:
        all_nutrition_zero = all(
            food["calories_kcal"] == 0
            and food["protein_g"] == 0
            and food["carbs_g"] == 0
            and food["fat_g"] == 0
            for food in clean_foods
        )

        if all_nutrition_zero:
            raise HTTPException(
                status_code=502,
                detail=(
                    "The AI identified food but returned no usable "
                    "nutrition estimates. Please try another photo. "
                    "If this keeps happening, the vision model's "
                    "nutrition output needs further debugging."
                ),
            )

    food_log = FoodLog(
        user_id=current_user.id,
        meal_name=meal_name,
        foods_json=clean_foods,
        total_calories_kcal=totals["total_calories_kcal"],
        total_protein_g=totals["total_protein_g"],
        total_carbs_g=totals["total_carbs_g"],
        total_fat_g=totals["total_fat_g"],
        confidence=confidence,
        notes=notes,
        nutrition_tip=nutrition_tip,
    )

    try:
        db.add(food_log)
        db.commit()
        db.refresh(food_log)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=(
                "The meal was analyzed, but saving it failed. "
                "Please try again."
            ),
        )

    return {
        "id": food_log.id,
        "meal_name": food_log.meal_name,
        "foods": clean_foods,
        "total_calories_kcal": totals["total_calories_kcal"],
        "total_protein_g": totals["total_protein_g"],
        "total_carbs_g": totals["total_carbs_g"],
        "total_fat_g": totals["total_fat_g"],
        "confidence": food_log.confidence,
        "notes": food_log.notes or "",
        "nutrition_tip": food_log.nutrition_tip or "",
        "logged_at": food_log.logged_at.isoformat(),
        "saved": True,
    }
