
import { useState } from "react";
import "./FeatureBase.css";
import "./GoalGapPredictor.css";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function GoalGapPredictor() {
  const [goal, setGoal] = useState("Weekly workouts");
  const [current, setCurrent] = useState(3);
  const [target, setTarget] = useState(5);
  const [unit, setUnit] = useState("workouts");
  const [direction, setDirection] = useState("increase");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch(`${API}/features/goal-gap/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal_name: goal,
          current_value: Number(current),
          target_value: Number(target),
          unit,
          direction,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not calculate goal gap.");
      setResult(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="feature-page goal-gap-feature">
      <header className="feature-header">
        <span className="feature-eyebrow">PROGRESS CHECK</span>
        <h1>Goal Gap Predictor</h1>
        <p>Compare your current progress against the target you set.</p>
      </header>
      <form className="feature-panel feature-form" onSubmit={submit}>
        <label>Goal name
          <input value={goal} onChange={(e) => setGoal(e.target.value)} required />
        </label>
        <div className="feature-two-columns">
          <label>Current value
            <input type="number" step="any" value={current}
              onChange={(e) => setCurrent(e.target.value)} required />
          </label>
          <label>Target value
            <input type="number" step="any" value={target}
              onChange={(e) => setTarget(e.target.value)} required />
          </label>
        </div>
        <label>Unit
          <input value={unit} onChange={(e) => setUnit(e.target.value)} />
        </label>
        <label>Target direction
          <select value={direction} onChange={(e) => setDirection(e.target.value)}>
            <option value="increase">Increase toward target</option>
            <option value="decrease">Decrease toward target</option>
          </select>
        </label>
        <button className="feature-button">Calculate goal gap</button>
      </form>
      {error && <p className="feature-error" role="alert">{error}</p>}
      {result && (
        <article className="feature-panel goal-gap-result">
          <span>{result.status}</span>
          <h2>{result.goal_name}</h2>
          <strong className="goal-gap-number">{result.progress_percent}%</strong>
          <progress value={result.progress_percent} max="100" />
          <p>Remaining gap: {result.gap} {result.unit}</p>
          <p className="feature-note">{result.note}</p>
        </article>
      )}
    </section>
  );
}
