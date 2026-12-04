
import { useState } from "react";
import { recommendExerciseReplacements } from "./api";
import "./SmartExerciseReplacement.css";

export default function SmartExerciseReplacement({ onBack }) {
  const [exercise, setExercise] = useState("");
  const [equipment, setEquipment] = useState("No equipment");
  const [space, setSpace] = useState("Small room");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [preference, setPreference] = useState("General fitness");
  const [alternatives, setAlternatives] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setAlternatives([]);

    if (!exercise.trim()) {
      setError("Please enter the exercise you want to replace.");
      return;
    }

    setLoading(true);

    try {
      const data = await recommendExerciseReplacements({
        exercise: exercise.trim(),
        equipment,
        space,
        difficulty,
        preference,
      });

      setAlternatives(
        Array.isArray(data.alternatives) ? data.alternatives : []
      );

      if (!Array.isArray(data.alternatives) || !data.alternatives.length) {
        setError("No alternatives returned. Please try again.");
      }
    } catch (err) {
      setError(err.message || "Unable to generate alternatives.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="exercise-replacement-page">
      <header className="replacement-header">
        <button
          type="button"
          className="replacement-back-button"
          onClick={onBack}
        >
          ← Back to Dashboard
        </button>

        <p className="replacement-eyebrow">FITLIFE · SMART TRAINING</p>
        <h1>Smart Exercise Replacement</h1>
        <p className="replacement-subtitle">
          Find exercises that fit your equipment, space, and fitness level.
        </p>
      </header>

      <section className="replacement-hero">
        <div>
          <span className="replacement-status-dot" />
          YOUR WORKOUT, YOUR WAY
          <h2>No equipment? No problem.</h2>
          <p>
            Replace exercises with practical alternatives that fit your
            environment and preferences.
          </p>
        </div>
        <div className="replacement-hero-icon" aria-hidden="true">
          🏋️
        </div>
      </section>

      <form className="replacement-form" onSubmit={handleSubmit}>
        <h2>Customize your alternatives</h2>

        <label htmlFor="replacement-exercise">
          Exercise to replace
        </label>
        <input
          id="replacement-exercise"
          value={exercise}
          onChange={(event) => setExercise(event.target.value)}
          placeholder="e.g. Barbell squat, pull-ups, bench press"
          required
        />

        <div className="replacement-fields-grid">
          <label>
            Available equipment
            <select
              value={equipment}
              onChange={(event) => setEquipment(event.target.value)}
            >
              <option>No equipment</option>
              <option>Dumbbells</option>
              <option>Resistance bands</option>
              <option>Gym equipment</option>
              <option>Bodyweight and household items</option>
            </select>
          </label>

          <label>
            Available space
            <select
              value={space}
              onChange={(event) => setSpace(event.target.value)}
            >
              <option>Small room</option>
              <option>Home workout area</option>
              <option>Outdoor space</option>
              <option>Full gym</option>
            </select>
          </label>

          <label>
            Fitness level
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </label>

          <label>
            Workout preference
            <select
              value={preference}
              onChange={(event) => setPreference(event.target.value)}
            >
              <option>General fitness</option>
              <option>Strength</option>
              <option>Cardio</option>
              <option>Low-impact</option>
              <option>Joint-friendly</option>
              <option>Flexibility and mobility</option>
            </select>
          </label>
        </div>

        {error && (
          <p className="replacement-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="replacement-generate-button"
          disabled={loading}
        >
          {loading ? "Finding alternatives..." : "✦ Find Alternatives"}
        </button>
      </form>

      {alternatives.length > 0 && (
        <section className="replacement-results" aria-live="polite">
          <p className="replacement-eyebrow">YOUR PERSONALIZED OPTIONS</p>
          <h2>Exercises to try</h2>

          {alternatives.map((item, index) => (
            <article
              className="replacement-card"
              key={`${item.name}-${index}`}
            >
              <span className="replacement-card-tag">
                ALTERNATIVE {index + 1}
              </span>

              <h3>{item.name}</h3>
              <p>{item.description}</p>

              <div className="replacement-meta">
                <span>Level: {item.difficulty || difficulty}</span>
                <span>Equipment: {item.equipment || "Not specified"}</span>
              </div>

              <p>
                <strong>Sets:</strong> {item.sets ?? "As appropriate"}
                {" · "}
                <strong>Reps/duration:</strong>{" "}
                {item.reps || "As appropriate"}
              </p>

              <h4>How to do it</h4>
              <ol>
                {(item.instructions || []).map((step, stepIndex) => (
                  <li key={stepIndex}>{step}</li>
                ))}
              </ol>

              {item.form_tip && (
                <p className="replacement-tip">
                  <strong>Form tip:</strong> {item.form_tip}
                </p>
              )}
            </article>
          ))}

          <p className="replacement-safety-note">
            Stop if an exercise causes pain. Use controlled movements and
            choose a variation suited to your ability.
          </p>
        </section>
      )}
    </main>
  );
}
