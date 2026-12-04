
import { useState } from "react";
import "./FeatureBase.css";
import "./LeftoverFood.css";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function LeftoverFood() {
  const [ingredients, setIngredients] = useState("Rice, carrots, peas");
  const [diet, setDiet] = useState("Vegetarian");
  const [minutes, setMinutes] = useState(20);
  const [ideas, setIdeas] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setIdeas("");

    try {
      const response = await fetch(`${API}/features/leftovers/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients: ingredients.split(",").map((item) => item.trim()).filter(Boolean),
          dietary_preference: diet,
          available_minutes: Number(minutes),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not generate meal ideas.");
      setIdeas(data.ideas);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="feature-page leftovers-feature">
      <header className="feature-header">
        <span className="feature-eyebrow">LESS WASTE · MORE IDEAS</span>
        <h1>Leftover Food Reducer</h1>
        <p>Turn available ingredients into practical meal ideas.</p>
      </header>

      <form className="feature-panel feature-form" onSubmit={submit}>
        <label>Available ingredients
          <textarea
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
            placeholder="Separate ingredients with commas"
            required
          />
        </label>
        <label>Dietary preference
          <select value={diet} onChange={(e) => setDiet(e.target.value)}>
            <option>Vegetarian</option>
            <option>Vegan</option>
            <option>High protein</option>
            <option>No preference</option>
          </select>
        </label>
        <label>Available time
          <select value={minutes} onChange={(e) => setMinutes(e.target.value)}>
            {[10, 15, 20, 30, 45, 60, 90, 120].map((n) => (
              <option key={n} value={n}>{n} minutes</option>
            ))}
          </select>
        </label>
        <button className="feature-button" disabled={loading}>
          {loading ? "Finding ideas..." : "Suggest meals"}
        </button>
      </form>

      {error && <p className="feature-error" role="alert">{error}</p>}
      {ideas && (
        <article className="feature-panel feature-result">
          <h2>Your meal ideas</h2>
          <pre>{ideas}</pre>
        </article>
      )}
    </section>
  );
}
