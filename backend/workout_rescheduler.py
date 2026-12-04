
import requests


OLLAMA_URL = "http://127.0.0.1:11434/api/generate"
MODEL_NAME = "qwen2.5:1.5b"


def reschedule_workouts(
    missed: str,
    reason: str,
    days: int,
    minutes: int,
) -> str:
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

Return the updated schedule with clear headings and bullet points.
"""

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False,
            },
            timeout=180,
        )
        response.raise_for_status()

        result = response.json()
        return result["response"].strip()

    except requests.RequestException as exc:
        raise RuntimeError(
            "Could not connect to Ollama. Check that Ollama is running."
        ) from exc
