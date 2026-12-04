
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field


GoalType = Literal[
    "weight_loss",
    "muscle_gain",
    "general_fitness",
    "endurance",
    "flexibility",
]

ExperienceType = Literal["beginner", "intermediate", "advanced"]

ActivityLevelType = Literal[
    "sedentary",
    "lightly_active",
    "moderately_active",
    "very_active",
]

DietType = Literal[
    "none",
    "vegetarian",
    "vegan",
    "eggetarian",
    "non_vegetarian",
]

TrainerPreferenceType = Literal["woman", "man", "any"]


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr


class ProfileInput(BaseModel):
    age: int | None = Field(default=None, ge=13, le=120)
    height_cm: float | None = Field(default=None, gt=0, le=300)
    weight_kg: float | None = Field(default=None, gt=0, le=700)

    gender: str | None = None
    trainer_preference: TrainerPreferenceType = "any"

    goal: GoalType | None = None
    experience: ExperienceType | None = None
    activity_level: ActivityLevelType | None = None
    equipment: str | None = Field(default=None, max_length=255)
    dietary_preference: DietType | None = None
    medical_notes: str | None = Field(default=None, max_length=2000)


class ProfileResponse(ProfileInput):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    updated_at: datetime


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    conversation_history: list[dict] = Field(default_factory=list)


class ChatResponse(BaseModel):
    reply: str


class WorkoutResponse(BaseModel):
    workout_plan: str


class WeightEntryCreate(BaseModel):
    weight_kg: float = Field(gt=0, le=700)


class WeightEntryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    weight_kg: float
    recorded_at: datetime



from datetime import date
from typing import Optional


class WellnessLogCreate(BaseModel):
    sleep_hours: Optional[float] = Field(default=None, ge=0, le=24)
    water_liters: Optional[float] = Field(default=None, ge=0, le=20)
    mood: Optional[str] = Field(default=None, max_length=30)
    energy_level: Optional[int] = Field(default=None, ge=1, le=10)
    stress_level: Optional[int] = Field(default=None, ge=1, le=10)
    notes: Optional[str] = Field(default=None, max_length=1000)
    recorded_date: Optional[date] = None
