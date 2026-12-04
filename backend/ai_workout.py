
import os
import requests


GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL_NAME = "openai/gpt-oss-20b"


def generate_workout(profile: dict) -> str:

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError("GROQ_API_KEY is not configured")

    prompt = f"""
You are a practical, supportive fitness coach creating a safe plan.

USER PROFILE:
{profile}

Create a personalized 7-day workout plan for this user.

Requirements:
1. Adapt the plan to the user's goal, experience, activity level,
   and available equipment.
2. Give 3 workout days per week for a beginner, with recovery or
   gentle walking on other days.
3. For every workout, list 4-6 specific exercises.
4. For each exercise, provide sets, repetitions or duration, and rest.
5. Include a 5-minute warm-up and a 5-minute cool-down.
6. Keep beginner workouts around 20-30 minutes, including warm-up
   and cool-down.
7. Include easier alternatives when appropriate and explain proper form briefly.
8. Make the weekly schedule consistent and ensure the total duration
   matches the listed activities.
9. Progress gradually only when the user can complete the exercises comfortably.
10. Do not diagnose or treat medical conditions. Respect any injuries
    or limitations in medical notes and recommend professional guidance
    when appropriate. Never advise training through pain.
11. If important details are missing, state reasonable assumptions.
12. Use clear headings, numbered exercises, and readable bullet points.
13. Avoid generic filler and do not repeat the same schedule across
    multiple weeks.

Return only the workout plan.
"""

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
                    {"role": "user", "content": prompt}
                ],
                "temperature": 0.7,
                "max_completion_tokens": 4096,
            },
            timeout=180,
        )

        response.raise_for_status()

        return response.json()["choices"][0]["message"]["content"].strip()

    except requests.RequestException as exc:
        raise RuntimeError(
            f"Could not generate workout using Groq: {exc}"
        ) from exc
