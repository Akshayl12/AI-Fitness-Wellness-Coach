from meal_planner import generate_meal_plan
from contextlib import asynccontextmanager
from datetime import datetime, timezone
import jwt

from busy_day_rescheduler import router as busy_day_router
from wellness_consistency import router as consistency_router
from portion_correction import router as portion_router
from hydration_reminder import router as hydration_router
from explainable_recommendations import router as explain_router
from goal_gap_predictor import router as goal_gap_router
from multilingual_coach import router as language_router
from leftover_food import router as leftovers_router
from privacy_local_ai import router as privacy_router

from workout_rescheduler import reschedule_workouts
from fastapi import Form, HTTPException, status, Depends
from smart_exercise_replacement import recommend_exercise_replacements
from fastapi import File, Form, UploadFile
from cook_with_ingredients import generate_recipes
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy import desc, inspect, text
from sqlalchemy.orm import Session
from weekly_analyzer import analyze_weekly_patterns, generate_ai_insights
from ai_chat import chat_with_ai
from ai_workout import generate_workout
from database import Base, engine, get_db
from food_scanner import router as food_scanner_router
from models import (
    FoodLog,
    FitnessProfile,
    User,
    WeightEntry,
    WellnessLog,
    WorkoutHistory,
)
from schemas import (
    AuthResponse,
    ChatRequest,
    LoginRequest,
    ProfileInput,
    ProfileResponse,
    RegisterRequest,
    UserResponse,
    WellnessLogCreate,
    WeightEntryCreate,
    WeightEntryResponse,
)
from security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create missing tables without deleting existing user data.
    Base.metadata.create_all(bind=engine)

    # Migrate new profile fields for existing SQLite databases.
    with engine.begin() as connection:
        columns = {
            column["name"]
            for column in inspect(connection).get_columns("fitness_profiles")
        }

        if "gender" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE fitness_profiles "
                    "ADD COLUMN gender VARCHAR(30)"
                )
            )

        if "trainer_preference" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE fitness_profiles "
                    "ADD COLUMN trainer_preference VARCHAR(30) "
                    "NOT NULL DEFAULT 'any'"
                )
            )

    yield


app = FastAPI(
    title="AI Fitness & Wellness Coach API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://ai-fitness-wellness-coach-qs060nr1a-akshayl12.vercel.app",
        "https://ai-fitness-wellness-coach-one.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(food_scanner_router)
app.include_router(busy_day_router)
app.include_router(consistency_router)
app.include_router(portion_router)
app.include_router(hydration_router)
app.include_router(explain_router)
app.include_router(goal_gap_router)
app.include_router(language_router)
app.include_router(leftovers_router)
app.include_router(privacy_router)


# -------------------- Authentication --------------------

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired authentication token. Please sign in again.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = decode_access_token(token)
        if not payload:
            raise credentials_error

        subject = payload.get("sub")
        if subject is None:
            raise credentials_error

        user_id = int(subject)

    except (jwt.InvalidTokenError, ValueError, TypeError, AttributeError):
        raise credentials_error

    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise credentials_error

    return user


@app.get("/")
def root():
    return {
        "message": "AI Fitness & Wellness Coach API is running",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post(
    "/auth/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db),
):
    email = str(data.email).strip().lower()

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        name=data.name.strip(),
        email=email,
        password_hash=hash_password(data.password),
    )

    try:
        db.add(user)
        db.flush()

        db.add(FitnessProfile(user_id=user.id))
        db.commit()
        db.refresh(user)

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not create account.",
        ) from exc

    return AuthResponse(
        access_token=create_access_token(user.id),
        user=UserResponse.model_validate(user),
    )


@app.post("/auth/login", response_model=AuthResponse)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db),
):
    email = str(data.email).strip().lower()
    user = db.query(User).filter(User.email == email).first()

    if user is None or not verify_password(
        data.password,
        user.password_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    return AuthResponse(
        access_token=create_access_token(user.id),
        user=UserResponse.model_validate(user),
    )


@app.post("/auth/token")
def oauth_login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    email = form_data.username.strip().lower()
    user = db.query(User).filter(User.email == email).first()

    if user is None or not verify_password(
        form_data.password,
        user.password_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer",
    }


@app.get("/auth/me", response_model=UserResponse)
def get_me(user: User = Depends(get_current_user)):
    return user


# -------------------- Fitness profile --------------------

@app.get("/profile", response_model=ProfileResponse)
def get_profile(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(FitnessProfile)
        .filter(FitnessProfile.user_id == user.id)
        .first()
    )

    if profile is None:
        profile = FitnessProfile(user_id=user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return profile


@app.put("/profile", response_model=ProfileResponse)
def update_profile(
    data: ProfileInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(FitnessProfile)
        .filter(FitnessProfile.user_id == user.id)
        .first()
    )

    if profile is None:
        profile = FitnessProfile(user_id=user.id)
        db.add(profile)

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)

    profile.updated_at = datetime.now(timezone.utc).replace(tzinfo=None)

    try:
        db.commit()
        db.refresh(profile)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not save your fitness profile.",
        ) from exc

    return profile


# -------------------- AI workout generation --------------------

@app.post("/workout/generate")
def create_personalized_workout(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(FitnessProfile)
        .filter(FitnessProfile.user_id == user.id)
        .first()
    )

    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fitness profile not found. Please save your profile first.",
        )

    profile_data = {
        "age": profile.age,
        "height_cm": profile.height_cm,
        "weight_kg": profile.weight_kg,
        "gender": profile.gender,
        "trainer_preference": profile.trainer_preference or "any",
        "goal": profile.goal,
        "experience": profile.experience,
        "activity_level": profile.activity_level,
        "equipment": profile.equipment,
        "dietary_preference": profile.dietary_preference,
        "medical_notes": profile.medical_notes,
    }

    try:
        workout_plan = generate_workout(profile_data)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    # Store the generated plan as text for reliable history retrieval.
    if isinstance(workout_plan, str):
        plan_text = workout_plan
    else:
        import json
        plan_text = json.dumps(workout_plan, ensure_ascii=False, default=str)

    saved_workout = WorkoutHistory(
        user_id=user.id,
        title="Personalized workout",
        workout_plan=plan_text,
    )

    try:
        db.add(saved_workout)
        db.commit()
        db.refresh(saved_workout)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Workout generated, but saving it failed.",
        ) from exc

    return {
        "id": saved_workout.id,
        "workout_plan": workout_plan,
        "profile_used": profile_data,
        "saved": True,
        "created_at": saved_workout.created_at.isoformat(),
    }


@app.get("/workout/history")
def get_workout_history(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    workouts = (
        db.query(WorkoutHistory)
        .filter(WorkoutHistory.user_id == user.id)
        .order_by(desc(WorkoutHistory.created_at))
        .limit(100)
        .all()
    )

    return [
        {
            "id": workout.id,
            "title": workout.title,
            "workout_plan": workout.workout_plan,
            "completed": bool(workout.completed),
            "created_at": workout.created_at.isoformat(),
        }
        for workout in workouts
    ]


# -------------------- Food history --------------------

@app.get("/food-history")
def get_food_history(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    meals = (
        db.query(FoodLog)
        .filter(FoodLog.user_id == user.id)
        .order_by(desc(FoodLog.logged_at))
        .limit(100)
        .all()
    )

    return [
        {
            "id": meal.id,
            "meal_name": meal.meal_name,
            "foods": meal.foods_json,
            "total_calories_kcal": meal.total_calories_kcal,
            "total_protein_g": meal.total_protein_g,
            "total_carbs_g": meal.total_carbs_g,
            "total_fat_g": meal.total_fat_g,
            "confidence": meal.confidence,
            "notes": meal.notes,
            "nutrition_tip": meal.nutrition_tip,
            "logged_at": meal.logged_at.isoformat(),
        }
        for meal in meals
    ]

# -------------------- Weekly wellness analyzer --------------------

@app.get("/wellness/weekly-analysis")
def get_weekly_wellness_analysis(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    wellness_entries = (
        db.query(WellnessLog)
        .filter(WellnessLog.user_id == current_user.id)
        .order_by(desc(WellnessLog.recorded_at))
        .limit(90)
        .all()
    )

    workout_entries = (
        db.query(WorkoutHistory)
        .filter(WorkoutHistory.user_id == current_user.id)
        .order_by(desc(WorkoutHistory.created_at))
        .limit(100)
        .all()
    )

    food_entries = (
        db.query(FoodLog)
        .filter(FoodLog.user_id == current_user.id)
        .order_by(desc(FoodLog.logged_at))
        .limit(100)
        .all()
    )

    wellness_data = [
        {
            "sleep_hours": entry.sleep_hours,
            "water_liters": entry.water_liters,
            "mood": entry.mood,
            "energy_level": entry.energy_level,
            "stress_level": entry.stress_level,
            "recorded_at": entry.recorded_at,
        }
        for entry in wellness_entries
    ]

    workout_data = [
        {
            "completed": bool(workout.completed),
            "created_at": workout.created_at,
        }
        for workout in workout_entries
    ]

    food_data = [
        {
            "total_calories_kcal": meal.total_calories_kcal,
            "total_protein_g": meal.total_protein_g,
            "logged_at": meal.logged_at,
        }
        for meal in food_entries
    ]

    summary = analyze_weekly_patterns(
        wellness_data,
        workout_data,
        food_data,
    )

    
    if summary["wellness_entries_count"] == 0:
        ai_insights = (
            "Your available records show "
            f"{summary['workout_plans_count']} workout plans, "
            f"{summary['completed_workouts_count']} completed workouts, "
            f"and {summary['food_logs_count']} food logs. "
            "No wellness check-ins were recorded during this period, "
            "so sleep, hydration, mood, energy, and stress patterns "
            "cannot yet be assessed. "
            "Next week, try recording a wellness check-in each day "
            "and mark workouts as completed when you finish them. "
            "Keep logging what you can; these records will help "
            "reveal meaningful patterns over time."
        )
        ai_available = False
    else:
        try:
            ai_insights = generate_ai_insights(summary)
            ai_available = True
        except RuntimeError:
            ai_insights = (
                "AI insights are temporarily unavailable. "
                "You can still use the rule-based findings below."
            )
            ai_available = False

    return {
        "summary": summary,
        "ai_insights": ai_insights,
        "ai_available": ai_available,
    }


# -------------------- Weight progress --------------------

@app.post("/wellness/log")
def create_wellness_log(
    request: WellnessLogCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry_date = request.recorded_date or datetime.now(timezone.utc).date()

    entry = WellnessLog(
        user_id=current_user.id,
        sleep_hours=request.sleep_hours,
        water_liters=request.water_liters,
        mood=request.mood,
        energy_level=request.energy_level,
        stress_level=request.stress_level,
        notes=request.notes,
        recorded_at=datetime.combine(
            entry_date,
            datetime.min.time(),
        ),
    )

    db.add(entry)
    db.commit()
    db.refresh(entry)

    return {
        "message": "Wellness entry saved successfully",
        "id": entry.id,
        "recorded_at": entry.recorded_at,
    }

@app.get("/wellness/history")
def get_wellness_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entries = (
        db.query(WellnessLog)
        .filter(WellnessLog.user_id == current_user.id)
        .order_by(desc(WellnessLog.recorded_at))
        .limit(90)
        .all()
    )

    return [
        {
            "id": entry.id,
            "sleep_hours": entry.sleep_hours,
            "water_liters": entry.water_liters,
            "mood": entry.mood,
            "energy_level": entry.energy_level,
            "stress_level": entry.stress_level,
            "notes": entry.notes,
            "recorded_at": entry.recorded_at,
        }
        for entry in entries
    ]

@app.post(
    "/weight",
    response_model=WeightEntryResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_weight_entry(
    data: WeightEntryCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry = WeightEntry(
        user_id=user.id,
        weight_kg=data.weight_kg,
    )

    try:
        db.add(entry)
        db.commit()
        db.refresh(entry)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not save your weight entry.",
        ) from exc

    return entry


@app.get("/weight/history", response_model=list[WeightEntryResponse])
def get_weight_history(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(WeightEntry)
        .filter(WeightEntry.user_id == user.id)
        .order_by(desc(WeightEntry.recorded_at))
        .limit(365)
        .all()
    )


# -------------------- AI coach chat --------------------

@app.post("/chat")
def chat_endpoint(
    request: ChatRequest,
    user: User = Depends(get_current_user),
):
    message = request.message.strip()

    if not message:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a message.",
        )

    try:
        reply = chat_with_ai(
            message,
            request.conversation_history,
        )
        return {"reply": reply}

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI coach could not respond. Please try again later or check the Groq API configuration.",
        ) from exc
# -------------------- Budget-based meal planner --------------------

@app.post("/meal-plan/generate")
def create_meal_plan(
    daily_budget: int = 200,
    diet_preference: str = "both",
    meals_per_day: int = 4,
    user: User = Depends(get_current_user),
):
    try:
        return generate_meal_plan(
            daily_budget=daily_budget,
            diet_preference=diet_preference,
            meals_per_day=meals_per_day,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
        
# -------------------- Cook With Ingredients --------------------

@app.post("/cook-with-ingredients/generate")
async def create_recipes_from_ingredients(
    ingredients: str = Form(""),
    dietary_preference: str = Form("Any"),
    max_cooking_time: int = Form(30),
    budget: float = Form(200),
    photo: UploadFile | None = File(None),
    user: User = Depends(get_current_user),
):
    image_bytes = None

    if photo is not None:
        if not photo.content_type or not photo.content_type.startswith("image/"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please upload a valid image.",
            )

        image_bytes = await photo.read()

        if len(image_bytes) > 8 * 1024 * 1024:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Please upload an image smaller than 8 MB.",
            )

    try:
        return generate_recipes(
            ingredients=ingredients,
            dietary_preference=dietary_preference,
            max_cooking_time=max_cooking_time,
            budget=budget,
            image_bytes=image_bytes,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
        

# -------------------- Smart Exercise Replacement --------------------

@app.post("/smart-exercise-replacement")
async def smart_exercise_replacement(
    exercise: str = Form(...),
    equipment: str = Form("No equipment"),
    space: str = Form("Small room"),
    difficulty: str = Form("Beginner"),
    preference: str = Form("General fitness"),
    user: User = Depends(get_current_user),
):
    try:
        return recommend_exercise_replacements(
            exercise=exercise,
            equipment=equipment,
            space=space,
            difficulty=difficulty,
            preference=preference,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

# -------------------- Workout Rescheduler --------------------

@app.post("/workout/reschedule")
def reschedule_workout_endpoint(
    missed: str = Form(...),
    reason: str = Form("Missed a workout"),
    days: int = Form(3),
    minutes: int = Form(30),
    user: User = Depends(get_current_user),
):
    if not missed.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter the missed workout.",
        )

    if not 1 <= days <= 7:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Available workout days must be between 1 and 7.",
        )

    if minutes not in (10, 15, 20, 30, 45, 60):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Choose a session length between 10 and 60 minutes.",
        )

    try:
        plan = reschedule_workouts(
            missed=missed.strip(),
            reason=reason,
            days=days,
            minutes=minutes,
        )
        return {
            "rescheduled_plan": plan,
            "ai_available": True,
        }

    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
