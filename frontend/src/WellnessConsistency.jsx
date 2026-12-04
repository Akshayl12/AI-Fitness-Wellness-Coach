
import { useState } from "react";
import "./WellnessConsistency.css";
import "./FeatureBase.css";
const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function WellnessConsistency() {
  const [values, setValues] = useState({
    workouts_completed: 3,
    workouts_planned: 4,
    meals_logged: 2,
    meals_expected: 3,
    water_glasses: 5,
    water_goal_glasses: 8,
    checkins_completed: 4,
    checkins_expected: 7,
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(key, value) {
    setValues((previous) => ({ ...previous, [key]: Number(value) }));
  }

  async function calculate(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/features/consistency/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not calculate score.");
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    ["workouts_completed", "Workouts completed"],
    ["workouts_planned", "Workouts planned"],
    ["meals_logged", "Meals logged"],
    ["meals_expected", "Meals expected"],
    ["water_glasses", "Water glasses"],
    ["water_goal_glasses", "Water goal (glasses)"],
    ["checkins_completed", "Check-ins completed"],
    ["checkins_expected", "Check-ins expected"],
  ];

  return (
    <section className="feature-page wellness-consistency">
      <header className="feature-header">
        <span className="feature-eyebrow">YOUR DAILY HABITS</span>
        <h1>Wellness Consistency</h1>
        <p>See how consistently you are recording your wellness habits.</p>
      </header>

      <form className="feature-panel feature-form" onSubmit={calculate}>
        <div className="consistency-fields">
          {fields.map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                type="number"
                min="0"
                max="1000"
                required
                value={values[key]}
                onChange={(e) => update(key, e.target.value)}
              />
            </label>
          ))}
        </div>
        <button className="feature-button" disabled={loading}>
          {loading ? "Calculating..." : "Calculate consistency"}
        </button>
      </form>

      {error && <p className="feature-error" role="alert">{error}</p>}

      {result && (
        <article className="feature-panel consistency-result">
          <div className="consistency-score">
            <strong>{result.score}</strong>
            <span>/100</span>
          </div>
          <h2>{result.message}</h2>
          {Object.entries(result.components).map(([name, score]) => (
            <div className="consistency-row" key={name}>
              <div><span>{name}</span><strong>{score}%</strong></div>
              <progress value={score} max="100" />
            </div>
          ))}
          <p className="feature-note">{result.disclaimer}</p>
        </article>
      )}
    </section>
  );
}
