
import os
import requests

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL_NAME = "openai/gpt-oss-20b"


def reschedule_workouts(
    missed: str,
    reason: str,
    days: int,
    minutes: int,
) -> str:
    """Create a realistic, flexible workout rescheduling plan."""

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError("Groq API key is not configured.")

    prompt = f"""
You are a practical, supportive fitness coach.

Create an updated workout schedule based on the user's situation.

USER DETAILS:
Missed workout: {missed}
Reason for rescheduling: {reason}
Available workout days this week: {days}
Available minutes per session: {minutes}

REQUIREMENTS:
1. Prioritize the missed workout when appropriate.
2. Fit every workout within the available session time.
3. Spread demanding workouts across the available days.
4. Include rest or gentle recovery when appropriate.
5. Do not double workout volume to compensate for missed sessions.
6. If there is insufficient time for every workout, prioritize the
   most important sessions and move the others to next week.
7. Keep the plan realistic, clear, and easy to follow.
8. Include exercise names, sets, repetitions or duration, and brief
   recovery guidance.
9. Never advise training through pain or ignoring an injury.
10. Do not diagnose or treat medical conditions.
11. State any assumptions if details are missing.
12. Keep the plan appropriate to the user's experience and limitations.

Return the updated schedule with clear headings and bullet points.
"""

    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a supportive and safety-conscious fitness coach. "
                    "Create realistic schedules and never recommend making up "
                    "missed workouts by doubling exercise volume."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
        "temperature": 0.5,
        "max_completion_tokens": 2048,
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
            "Could not connect to Groq AI service."
        ) from exc

    except (ValueError, KeyError, IndexError, TypeError) as exc:
        raise RuntimeError(
            "Groq returned an invalid response. Please try again."
        ) from exc
