
import { useState } from "react";
import "./FeatureBase.css";
import "./HydrationReminder.css";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function HydrationReminder() {
  const [water, setWater] = useState(750);
  const [goal, setGoal] = useState(2000);
  const [hours, setHours] = useState(6);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch(`${API}/features/hydration/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          water_ml_today: Number(water),
          goal_ml: Number(goal),
          waking_hours_remaining: Number(hours),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to plan hydration.");
      setResult(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="feature-page hydration-feature">
      <header className="feature-header">
        <span className="feature-eyebrow">DAILY HYDRATION</span>
        <h1>Hydration Reminder</h1>
        <p>Plan your remaining water intake around your day.</p>
      </header>

      <form className="feature-panel feature-form" onSubmit={submit}>
        <label>
          Water consumed (ml)
          <input type="number" min="0" max="20000" value={water}
            onChange={(e) => setWater(e.target.value)} required />
        </label>
        <label>
          Your daily goal (ml)
          <input type="number" min="1" max="20000" value={goal}
            onChange={(e) => setGoal(e.target.value)} required />
        </label>
        <label>
          Waking hours remaining
          <input type="number" min="0" max="18" value={hours}
            onChange={(e) => setHours(e.target.value)} required />
        </label>
        <button className="feature-button">Plan reminders</button>
      </form>

      {error && <p className="feature-error" role="alert">{error}</p>}
      {result && (
        <article className="feature-panel">
          <h2>{result.remaining_ml} ml remaining</h2>
          <p>{result.advice}</p>
          <div className="hydration-list">
            {result.reminders.map((item) => (
              <div key={item.hour_from_now}>
                <span>In {item.hour_from_now} hour(s)</span>
                <strong>{item.suggested_ml} ml</strong>
              </div>
            ))}
          </div>
          <p className="feature-note">{result.note}</p>
        </article>
      )}
    </section>
  );
}
