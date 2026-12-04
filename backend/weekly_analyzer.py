
import os
import requests
from collections import Counter
from datetime import datetime, timedelta

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL_NAME = "openai/gpt-oss-20b"


def generate_ai_insights(weekly_summary):
    """Generate concise, data-grounded wellness insights using Groq."""

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError("Groq API key is not configured.")

    prompt = f"""
You are FitBuddy, a supportive fitness and wellness coach.

Use only facts explicitly present in the weekly summary.
Never invent measurements, habits, progress, or health conditions.

Important rules:
- Missing values mean unknown, not zero.
- Workout plans are not the same as completed workouts.
- Food logs are individual entries, not necessarily full-day intake.
- Do not judge diet quality based on food-log counts.
- Do not make unsupported claims about averages or progress.
- If wellness data is missing, say it cannot yet be assessed.
- Give practical, gentle suggestions based on the available data.
- Do not recommend adding food logs just to increase their count.
- Avoid restrictive eating or excessive exercise advice.

Weekly summary:
{weekly_summary}

Return exactly these three headings, in this order:

Observations
- Write two short observations supported by the data.
- If there is insufficient information, clearly say so.

Suggestions for next week
- Write two practical, realistic suggestions.
- Tailor them to the available data.
- If measurements are missing, suggest recording them.

Encouragement
Write one short, encouraging sentence.

Formatting requirements:
- Use plain text and simple bullet points.
- Do not number the sections or observations.
- Do not use Markdown escape characters.
- Do not repeat the instructions.
- Keep the entire response under 150 words.
- Do not add any other headings or sections.
"""

    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a supportive, careful wellness assistant. "
                    "Use only the supplied data and follow the requested format."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
        "temperature": 0.4,
        "max_completion_tokens": 1024,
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
        answer = (
            result.get("choices", [{}])[0]
            .get("message", {})
            .get("content", "")
            .strip()
        )

        if not answer:
            raise RuntimeError("Groq returned an empty response.")

        return answer

    except requests.Timeout as exc:
        raise RuntimeError(
            "Groq took too long to respond. Please try again."
        ) from exc

    except requests.RequestException as exc:
        raise RuntimeError(
            "AI insights are temporarily unavailable. "
            "Please check the Groq connection."
        ) from exc

    except (ValueError, KeyError, IndexError, TypeError) as exc:
        raise RuntimeError(
            "The AI returned an invalid response. Please try again."
        ) from exc


def analyze_weekly_patterns(
    wellness_entries,
    workout_entries,
    food_entries,
):
    """Build a rule-based summary from the user's saved records."""

    now = datetime.now().replace(
        hour=23, minute=59, second=59, microsecond=999999
    )
    week_start = (now - timedelta(days=7)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )

    def parse_date(value):
        if isinstance(value, datetime):
            return value.replace(tzinfo=None)

        if isinstance(value, str):
            try:
                return datetime.fromisoformat(
                    value.replace("Z", "+00:00")
                ).replace(tzinfo=None)
            except ValueError:
                return None

        return None

    def is_recent(value):
        parsed = parse_date(value)
        return parsed is not None and week_start <= parsed <= now

    recent_wellness = [
        entry
        for entry in wellness_entries
        if is_recent(entry.get("recorded_at"))
    ]

    recent_workouts = [
        workout
        for workout in workout_entries
        if is_recent(workout.get("created_at"))
    ]

    recent_food = [
        meal
        for meal in food_entries
        if is_recent(meal.get("logged_at"))
    ]

    def average(field):
        values = []

        for entry in recent_wellness:
            value = entry.get(field)
            if value is not None:
                try:
                    values.append(float(value))
                except (TypeError, ValueError):
                    continue

        return round(sum(values) / len(values), 1) if values else None

    sleep_average = average("sleep_hours")
    water_average = average("water_liters")
    energy_average = average("energy_level")
    stress_average = average("stress_level")

    mood_values = [
        str(entry["mood"]).strip().lower()
        for entry in recent_wellness
        if entry.get("mood") and str(entry["mood"]).strip()
    ]

    common_mood = Counter(mood_values).most_common(1)
    most_common_mood = common_mood[0][0] if common_mood else None

    completed_workouts = [
        workout
        for workout in recent_workouts
        if workout.get("completed") is True
        or workout.get("completed") == 1
    ]

    def numeric_values(entries, field):
        values = []

        for entry in entries:
            value = entry.get(field)
            if value is not None:
                try:
                    values.append(float(value))
                except (TypeError, ValueError):
                    continue

        return values

    calorie_values = numeric_values(
        recent_food, "total_calories_kcal"
    )
    protein_values = numeric_values(
        recent_food, "total_protein_g"
    )

    calorie_average = (
        round(sum(calorie_values) / len(calorie_values))
        if calorie_values
        else None
    )

    protein_average = (
        round(sum(protein_values) / len(protein_values), 1)
        if protein_values
        else None
    )

    findings = []

    if sleep_average is not None:
        findings.append(
            f"Average logged sleep was {sleep_average} hours. "
            "Sleep needs vary by age and individual; consider "
            "whether the sleep routine feels restful."
        )

    if water_average is not None:
        findings.append(
            f"Average logged water intake was {water_average} litres. "
            "Hydration needs vary with the person and their circumstances."
        )

    if energy_average is not None and energy_average < 5:
        findings.append(
            "Logged energy levels average below 5. "
            "Consider reviewing rest and daily routines."
        )

    if stress_average is not None and stress_average >= 7:
        findings.append(
            "Logged stress levels average 7 or higher. "
            "Consider breaks and relaxing activities."
        )

    if not findings:
        findings.append(
            "No strong wellness patterns could be identified "
            "from the available measurements."
        )

    if not recent_wellness:
        findings.append(
            "No wellness check-ins were recorded during this period. "
            "Sleep, water, mood, energy, and stress patterns "
            "cannot yet be assessed."
        )

    if recent_workouts and not completed_workouts:
        findings.append(
            "Workout plans were recorded, but no completed workouts "
            "were recorded in the available workout history."
        )

    if recent_food:
        findings.append(
            f"{len(recent_food)} food logs were recorded. "
            "These entries alone cannot establish total daily intake "
            "or whether the overall diet is balanced."
        )

    return {
        "period_days": 7,
        "wellness_entries_count": len(recent_wellness),
        "workout_plans_count": len(recent_workouts),
        "completed_workouts_count": len(completed_workouts),
        "food_logs_count": len(recent_food),
        "averages": {
            "sleep_hours": sleep_average,
            "water_liters": water_average,
            "energy_level": energy_average,
            "stress_level": stress_average,
            "calories_per_food_log": calorie_average,
            "protein_g_per_food_log": protein_average,
        },
        "most_common_mood": most_common_mood,
        "findings": findings,
    }
