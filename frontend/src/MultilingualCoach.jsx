
import { useState } from "react";
import "./FeatureBase.css";
import "./MultilingualCoach.css";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function MultilingualCoach() {
  const [language, setLanguage] = useState("English");
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setReply("");

    try {
      const response = await fetch(`${API}/features/language/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, message }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Coach request failed.");
      setReply(data.reply);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="feature-page multilingual-feature">
      <header className="feature-header">
        <span className="feature-eyebrow">WELLNESS IN YOUR LANGUAGE</span>
        <h1>Multilingual Coach</h1>
        <p>Ask about workouts, routines, or everyday wellness.</p>
      </header>

      <form className="feature-panel feature-form" onSubmit={submit}>
        <label>Preferred language
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option>English</option>
            <option>Hindi</option>
            <option>Kannada</option>
          </select>
        </label>
        <label>Your message
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask your wellness question..."
            maxLength={3000}
            required
          />
        </label>
        <button className="feature-button" disabled={loading}>
          {loading ? "Preparing reply..." : "Ask coach"}
        </button>
      </form>

      {error && <p className="feature-error" role="alert">{error}</p>}
      {reply && (
        <article className="feature-panel feature-result">
          <h2>Coach response · {language}</h2>
          <pre>{reply}</pre>
        </article>
      )}
    </section>
  );
}
