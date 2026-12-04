
from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    JSON,
)
from sqlalchemy.orm import relationship

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    fitness_profile = relationship(
        "FitnessProfile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )

    workout_history = relationship(
        "WorkoutHistory",
        back_populates="user",
        cascade="all, delete-orphan",
    )

    food_logs = relationship(
        "FoodLog",
        back_populates="user",
        cascade="all, delete-orphan",
    )

    weight_entries = relationship(
        "WeightEntry",
        back_populates="user",
        cascade="all, delete-orphan",
    )


class FitnessProfile(Base):
    __tablename__ = "fitness_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    age = Column(Integer, nullable=True)
    height_cm = Column(Float, nullable=True)
    weight_kg = Column(Float, nullable=True)

    gender = Column(String(30), nullable=True)
    trainer_preference = Column(String(30), nullable=False, default="any")

    goal = Column(String(50), nullable=True)
    experience = Column(String(30), nullable=True)
    activity_level = Column(String(30), nullable=True)
    equipment = Column(String(255), nullable=True)
    dietary_preference = Column(String(40), nullable=True)
    medical_notes = Column(Text, nullable=True)

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )

    user = relationship("User", back_populates="fitness_profile")


class WorkoutHistory(Base):
    __tablename__ = "workout_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    title = Column(String(200), nullable=False, default="Personalized workout")
    workout_plan = Column(Text, nullable=False)
    completed = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="workout_history")


class FoodLog(Base):
    __tablename__ = "food_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    meal_name = Column(String(200), nullable=False, default="Scanned meal")
    foods_json = Column(JSON, nullable=False, default=list)

    total_calories_kcal = Column(Float, nullable=False, default=0)
    total_protein_g = Column(Float, nullable=False, default=0)
    total_carbs_g = Column(Float, nullable=False, default=0)
    total_fat_g = Column(Float, nullable=False, default=0)

    confidence = Column(String(30), nullable=True)
    notes = Column(Text, nullable=True)
    nutrition_tip = Column(Text, nullable=True)
    logged_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="food_logs")


class WeightEntry(Base):
    __tablename__ = "weight_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    weight_kg = Column(Float, nullable=False)
    recorded_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="weight_entries")

class WellnessLog(Base):
    __tablename__ = "wellness_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    sleep_hours = Column(Float, nullable=True)
    water_liters = Column(Float, nullable=True)
    mood = Column(String(30), nullable=True)
    energy_level = Column(Integer, nullable=True)
    stress_level = Column(Integer, nullable=True)
    notes = Column(Text, nullable=True)

    recorded_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
        index=True,
    )

    user = relationship("User")
