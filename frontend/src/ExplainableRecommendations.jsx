
import { useState } from "react";
import "./FeatureBase.css";
import "./ExplainableRecommendations.css";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function ExplainableRecommendations() {
  const [recommendation, setRecommendation] = useState("A 20-minute beginner strength session");
  const [goal, setGoal] = useState("Build strength consistently");
  const [activity, setActivity] = useState("beginner");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult("");
    try {
      const response = await fetch(`${API}/features/explain/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recommendation, goal, activity_level: activity,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not explain recommendation.");
      setResult(data.explanation);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="feature-page explain-feature">
      <header className="feature-header">
        <span className="feature-eyebrow">TRANSPARENT AI</span>
        <h1>Why This Recommendation?</h1>
        <p>Understand the reasoning and limitations behind a suggestion.</p>
      </header>
      <form className="feature-panel feature-form" onSubmit={submit}>
        <label>
          Recommendation
          <textarea value={recommendation} onChange={(e) => setRecommendation(e.target.value)} required />
        </label>
        <label>
          Your goal
          <input value={goal} onChange={(e) => setGoal(e.target.value)} required />
        </label>
        <label>
          Activity level
          <select value={activity} onChange={(e) => setActivity(e.target.value)}>
            <option value="beginner">Beginner</option>
            <option value="moderate">Moderate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <button className="feature-button" disabled={loading}>
          {loading ? "Explaining..." : "Explain recommendation"}
        </button>
      </form>
      {error && <p className="feature-error" role="alert">{error}</p>}
      {result && <article className="feature-panel feature-result">
        <h2>AI explanation</h2><pre>{result}</pre>
      </article>}
    </section>
  );
}
