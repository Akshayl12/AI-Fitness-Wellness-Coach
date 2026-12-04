
import { useState } from "react";
import "./BusyDayRescheduler.css";
import "./FeatureBase.css";
const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function BusyDayRescheduler() {
  const [missedWorkout, setMissedWorkout] = useState("Full body workout");
  const [reason, setReason] = useState("Busy schedule");
  const [days, setDays] = useState(3);
  const [minutes, setMinutes] = useState(20);
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generatePlan(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setPlan("");

    try {
      const response = await fetch(`${API}/features/rescheduler/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          missed_workout: missedWorkout,
          reason,
          days_available: Number(days),
          minutes_per_day: Number(minutes),
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Unable to create plan.");
      setPlan(result.plan);
    } catch (err) {
      setError(err.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="feature-page busy-rescheduler">
      <header className="feature-header">
        <span className="feature-eyebrow">SMART WORKOUT PLANNING</span>
        <h1>Busy-Day Rescheduler</h1>
        <p>Missed a workout? Build a realistic plan around your available time.</p>
      </header>

      <form className="feature-panel feature-form" onSubmit={generatePlan}>
        <label>
          Missed workout
          <input
            value={missedWorkout}
            onChange={(e) => setMissedWorkout(e.target.value)}
            minLength={2}
            maxLength={300}
            required
          />
        </label>

        <label>
          Why was it missed?
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={300}
          />
        </label>

        <div className="feature-two-columns">
          <label>
            Days available
            <select value={days} onChange={(e) => setDays(e.target.value)}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>{n} days</option>
              ))}
            </select>
          </label>

          <label>
            Minutes per day
            <select value={minutes} onChange={(e) => setMinutes(e.target.value)}>
              {[10, 15, 20, 30, 45, 60, 90, 120].map((n) => (
                <option key={n} value={n}>{n} minutes</option>
              ))}
            </select>
          </label>
        </div>

        <button className="feature-button" disabled={loading}>
          {loading ? "Building your plan..." : "Create recovery plan"}
        </button>
      </form>

      {error && <p className="feature-error" role="alert">{error}</p>}

      {plan && (
        <article className="feature-panel feature-result">
          <h2>Your adjusted schedule</h2>
          <pre>{plan}</pre>
        </article>
      )}
    </section>
  );
}
