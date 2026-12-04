
import { useMemo, useState } from "react";
import "./MoodWorkout.css";

const workoutLibrary = {
  recovery: [
    { name: "Gentle mobility", sets: "2 rounds", reps: "5 minutes", rest: "30 sec" },
    { name: "Easy walking", sets: "1 round", reps: "5 minutes", rest: "As needed" },
    { name: "Deep breathing", sets: "1 round", reps: "2 minutes", rest: "As needed" },
  ],
  light: [
    { name: "March in place", sets: "2", reps: "45 sec", rest: "30 sec" },
    { name: "Wall push-ups", sets: "2", reps: "8–10", rest: "45 sec" },
    { name: "Chair squats", sets: "2", reps: "8–10", rest: "45 sec" },
    { name: "Standing stretches", sets: "1", reps: "3 minutes", rest: "As needed" },
  ],
  moderate: [
    { name: "Bodyweight squats", sets: "3", reps: "10–12", rest: "45 sec" },
    { name: "Incline push-ups", sets: "3", reps: "8–12", rest: "45 sec" },
    { name: "Glute bridges", sets: "3", reps: "12", rest: "45 sec" },
    { name: "Bird dogs", sets: "2", reps: "10 each side", rest: "30 sec" },
  ],
  energetic: [
    { name: "Bodyweight squats", sets: "3", reps: "12", rest: "45 sec" },
    { name: "Push-ups or incline push-ups", sets: "3", reps: "8–12", rest: "60 sec" },
    { name: "Reverse lunges", sets: "3", reps: "8 each side", rest: "60 sec" },
    { name: "Mountain climbers", sets: "3", reps: "20 sec", rest: "45 sec" },
  ],
};

function getRecommendation({ energy, sleep, soreness, minutes, mood }) {
  let score = 50;

  score += { low: -20, medium: 0, high: 20 }[energy] ?? 0;
  score += sleep < 5 ? -20 : sleep < 7 ? -8 : sleep <= 9 ? 10 : 5;
  score += { none: 10, mild: -5, high: -25 }[soreness] ?? 0;
  score += { stressed: -8, low: -10, okay: 0, motivated: 5 }[mood] ?? 0;

  score = Math.max(0, Math.min(100, score));

  let level;

  if (soreness === "high" || sleep < 5 || score < 35) {
    level = "recovery";
  } else if (score < 55 || energy === "low") {
    level = "light";
  } else if (score < 78 || energy === "medium") {
    level = "moderate";
  } else {
    level = "energetic";
  }

  const available = Number(minutes);
  const durations = {
    recovery: 15,
    light: 20,
    moderate: 30,
    energetic: 40,
  };

  const duration = Math.min(available, durations[level]);
  const reasons = [];

  if (sleep < 7) {
    reasons.push("Short sleep reduces today's planned intensity");
  }

  if (soreness === "high") {
    reasons.push("High muscle soreness prioritizes recovery");
  }

  if (energy === "low") {
    reasons.push("Low energy calls for a gentler session");
  }

  if (mood === "stressed") {
    reasons.push("A stressful day benefits from a manageable session");
  }

  if (available < durations[level]) {
    reasons.push("The session is shortened to fit your available time");
  }

  if (!reasons.length) {
    reasons.push("Your check-in supports a balanced session");
  }

  return { score, level, duration, reasons };
}

export default function MoodWorkout({ onBack, dark, onToggleTheme }) {
  const [energy, setEnergy] = useState("medium");
  const [sleep, setSleep] = useState("7");
  const [soreness, setSoreness] = useState("none");
  const [minutes, setMinutes] = useState("30");
  const [mood, setMood] = useState("okay");
  const [generated, setGenerated] = useState(false);
  const [completed, setCompleted] = useState([]);

  const result = useMemo(
    () =>
      getRecommendation({
        energy,
        sleep: Number(sleep),
        soreness,
        minutes,
        mood,
      }),
    [energy, sleep, soreness, minutes, mood]
  );

  const labels = {
    recovery: "Recovery & Mobility",
    light: "Light Movement",
    moderate: "Balanced Full-Body",
    energetic: "Energizing Full-Body",
  };

  const exercises = workoutLibrary[result.level];

  function generate() {
    setCompleted([]);
    setGenerated(true);
  }

  const energyOptions = [
    ["low", "😴", "Low"],
    ["medium", "🙂", "Medium"],
    ["high", "⚡", "High"],
  ];

  const sorenessOptions = [
    ["none", "😊", "None"],
    ["mild", "😐", "Mild"],
    ["high", "🛑", "High"],
  ];

  const factors = [
    ["Energy", { low: 25, medium: 60, high: 95 }[energy]],
    ["Sleep", sleep < 5 ? 25 : sleep < 7 ? 55 : sleep <= 9 ? 90 : 80],
    ["Muscle recovery", { none: 95, mild: 65, high: 20 }[soreness]],
    ["Mood", { stressed: 40, low: 35, okay: 65, motivated: 90 }[mood]],
  ];

  return (
    <main className="mw-page">
      <div className="mw-top-actions">
        <button type="button" className="mw-back-button" onClick={onBack}>
          ← Back
        </button>

        <button
          type="button"
          className="mw-theme-button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
        >
          {dark ? "☀️ Light mode" : "🌙 Dark mode"}
        </button>
      </div>

      <header className="mw-header">
        <div>
          <p className="mw-eyebrow">PERSONALIZED WELLNESS</p>
          <h1>Mood &amp; Energy Workout</h1>
          <p className="mw-subtitle">
            Today's plan adapts to how you feel, how you slept, and the time you have.
          </p>
        </div>

        <div className="mw-header-icon" aria-hidden="true">
          ✦
        </div>
      </header>

      <section className="mw-summary">
        <div className="mw-score">
          <span className="mw-label">READINESS ESTIMATE</span>

          <div className="mw-score-line">
            <strong>{result.score}</strong>
            <span>/100</span>
          </div>

          <div
            className="mw-meter"
            role="progressbar"
            aria-label="Readiness estimate"
            aria-valuenow={result.score}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div style={{ width: `${result.score}%` }} />
          </div>

          <small>Informational estimate, not a medical assessment.</small>
        </div>

        <div className="mw-summary-detail">
          <span className="mw-label">RECOMMENDED SESSION</span>
          <h2>{labels[result.level]}</h2>
          <p>{result.duration} minutes · Bodyweight · Adjustable pace</p>
          <span className={`mw-pill ${result.level}`}>
            {result.level.toUpperCase()}
          </span>
        </div>
      </section>

      <div className="mw-layout">
        <section className="mw-card mw-checkin">
          <h2>How are you feeling today?</h2>
          <p className="mw-muted">
            Update your check-in and generate a suitable workout.
          </p>

          <label>Energy level</label>
          <div className="mw-options">
            {energyOptions.map(([value, icon, text]) => (
              <button
                type="button"
                key={value}
                className={energy === value ? "selected" : ""}
                aria-pressed={energy === value}
                onClick={() => setEnergy(value)}
              >
                <span>{icon}</span>
                {text}
              </button>
            ))}
          </div>

          <label htmlFor="mw-sleep">Sleep last night</label>
          <select
            id="mw-sleep"
            value={sleep}
            onChange={(e) => setSleep(e.target.value)}
          >
            <option value="4">Under 5 hours</option>
            <option value="6">5–6 hours</option>
            <option value="7">7–8 hours</option>
            <option value="9">Over 8 hours</option>
          </select>

          <label>Muscle soreness</label>
          <div className="mw-options">
            {sorenessOptions.map(([value, icon, text]) => (
              <button
                type="button"
                key={value}
                className={soreness === value ? "selected" : ""}
                aria-pressed={soreness === value}
                onClick={() => setSoreness(value)}
              >
                <span>{icon}</span>
                {text}
              </button>
            ))}
          </div>

          <label htmlFor="mw-mood">Current mood</label>
          <select
            id="mw-mood"
            value={mood}
            onChange={(e) => setMood(e.target.value)}
          >
            <option value="stressed">Stressed</option>
            <option value="low">Low motivation</option>
            <option value="okay">Doing okay</option>
            <option value="motivated">Motivated</option>
          </select>

          <label htmlFor="mw-time">Available time</label>
          <select
            id="mw-time"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
          >
            <option value="10">10 minutes</option>
            <option value="20">20 minutes</option>
            <option value="30">30 minutes</option>
            <option value="45">45 minutes</option>
          </select>

          <button type="button" className="mw-primary" onClick={generate}>
            Generate my workout →
          </button>
        </section>

        <section className="mw-card">
          <div className="mw-card-heading">
            <div>
              <p className="mw-eyebrow">YOUR WELLNESS SNAPSHOT</p>
              <h2>Readiness factors</h2>
            </div>

            <span className="mw-chart-icon" aria-hidden="true">
              ↗
            </span>
          </div>

          <p className="mw-muted">
            How today's inputs influence the estimate.
          </p>

          {factors.map(([label, value]) => (
            <div className="mw-factor" key={label}>
              <div className="mw-factor-label">
                <span>{label}</span>
                <strong>{value}%</strong>
              </div>

              <div
                className="mw-bar"
                role="progressbar"
                aria-label={label}
                aria-valuenow={value}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div style={{ width: `${value}%` }} />
              </div>
            </div>
          ))}

          <div className="mw-explanation">
            <strong>Why this recommendation?</strong>
            <ul>
              {result.reasons.map((reason) => (
                <li key={reason}>{reason}.</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {generated && (
        <section className="mw-card mw-workout">
          <div className="mw-card-heading">
            <div>
              <p className="mw-eyebrow">YOUR PERSONALIZED PLAN</p>
              <h2>{labels[result.level]}</h2>
              <p className="mw-muted">
                {result.duration} minutes · Warm up gently and adjust your pace.
              </p>
            </div>

            <span className="mw-pill">
              {completed.length}/{exercises.length} done
            </span>
          </div>

          <div className="mw-exercise-list">
            {exercises.map((exercise, index) => (
              <label
                className={`mw-exercise ${
                  completed.includes(index) ? "done" : ""
                }`}
                key={exercise.name}
              >
                <input
                  type="checkbox"
                  checked={completed.includes(index)}
                  onChange={(e) =>
                    setCompleted((old) =>
                      e.target.checked
                        ? [...old, index]
                        : old.filter((item) => item !== index)
                    )
                  }
                />

                <span className="mw-exercise-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="mw-exercise-info">
                  <strong>{exercise.name}</strong>
                  <small>
                    {exercise.sets} sets · {exercise.reps} · Rest {exercise.rest}
                  </small>
                </span>

                <span aria-hidden="true">✓</span>
              </label>
            ))}
          </div>

          <p className="mw-note">
            Stop if you experience pain, dizziness, chest discomfort, or unusual
            breathlessness. Severe soreness or illness may call for rest instead
            of exercise.
          </p>

          <button
            type="button"
            className="mw-primary"
            onClick={() => window.print()}
          >
            Print / Save workout
          </button>

          <p className="mw-muted">
            This version generates locally in your browser. It does not yet save
            the check-in or workout to your backend.
          </p>
        </section>
      )}
    </main>
  );
}
