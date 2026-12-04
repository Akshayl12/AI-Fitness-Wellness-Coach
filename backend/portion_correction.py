
from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(
    prefix="/features/portion",
    tags=["Portion Correction"],
)


class PortionRequest(BaseModel):
    food_name: str = Field(min_length=1, max_length=200)
    estimated_grams: float = Field(gt=0, le=10000)
    corrected_grams: float = Field(gt=0, le=10000)
    confidence: float = Field(ge=0, le=1)


@router.post("/")
def correct_portion(data: PortionRequest):
    if data.confidence >= 0.8:
        label = "High"
    elif data.confidence >= 0.5:
        label = "Medium"
    else:
        label = "Low"

    difference = round(
        data.corrected_grams - data.estimated_grams, 1
    )

    return {
        "food_name": data.food_name,
        "estimated_grams": data.estimated_grams,
        "corrected_grams": data.corrected_grams,
        "difference_grams": difference,
        "confidence": data.confidence,
        "confidence_label": label,
        "message": (
            f"Your {data.food_name} portion is now "
            f"{data.corrected_grams:g} g, a change of "
            f"{difference:+.1f} g. "
            "The corrected portion is ready for nutrition lookup."
        ),
        "note": (
            "Confidence describes uncertainty in the portion estimate, "
            "not nutritional accuracy."
        ),
        "nutrition": None,
    }
