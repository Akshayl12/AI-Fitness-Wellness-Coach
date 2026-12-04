
import { useState } from "react";
import "./PortionCorrection.css";
import "./FeatureBase.css";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function PortionCorrection() {
  const [food, setFood] = useState("Cooked rice");
  const [estimated, setEstimated] = useState("200");
  const [corrected, setCorrected] = useState("150");
  const [confidence, setConfidence] = useState(0.7);
  const [stage, setStage] = useState("conversation");
  const [messages, setMessages] = useState([
    {
      from: "coach",
      text: "I estimated your cooked rice portion at 200 g. How does that look?",
    },
  ]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function chooseAnswer(answer) {
    if (answer === "about right") {
      setCorrected(estimated);
      setMessages((previous) => [
        ...previous,
        { from: "you", text: "About right" },
        {
          from: "coach",
          text: "Great! You can confirm the amount or adjust it before continuing.",
        },
      ]);
    } else {
      setMessages((previous) => [
        ...previous,
        {
          from: "you",
          text: answer === "too much" ? "The estimate is too high" : "The estimate is too low",
        },
        {
          from: "coach",
          text: "What amount did you actually eat? Enter the quantity in grams below.",
        },
      ]);
    }

    setStage("correct");
    setResult(null);
    setError("");
  }

  async function submitCorrection(event) {
    event.preventDefault();

    const estimatedValue = Number(estimated);
    const correctedValue = Number(corrected);

    if (
      !food.trim() ||
      !Number.isFinite(estimatedValue) ||
      !Number.isFinite(correctedValue) ||
      estimatedValue <= 0 ||
      correctedValue <= 0 ||
      estimatedValue > 10000 ||
      correctedValue > 10000
    ) {
      setError("Enter a food name and portion amounts between 1 and 10,000 g.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/features/portion/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          food_name: food.trim(),
          estimated_grams: estimatedValue,
          corrected_grams: correctedValue,
          confidence: Number(confidence),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not update portion.");
      }

      setResult(data);
      setMessages((previous) => [
        ...previous,
        { from: "you", text: `My corrected portion is ${correctedValue} g.` },
        { from: "coach", text: data.message },
      ]);
      setStage("result");
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  function startAgain() {
    setMessages([
      {
        from: "coach",
        text: `I estimated your ${food} portion at ${estimated} g. How does that look?`,
      },
    ]);
    setStage("conversation");
    setResult(null);
    setError("");
  }

  return (
    <section className="feature-page portion-correction">
      <header className="feature-header">
        <span className="feature-eyebrow">YOUR AI FOOD COACH</span>
        <h1>Portion Correction</h1>
        <p>Review your food portion, correct the estimate, and compare your results.</p>
      </header>

      <article className="feature-panel portion-chat">
        <div className="portion-chat-heading">
          <div>
            <span className="portion-badge">AI WELLNESS COACH</span>
            <h2>Let's check your portion</h2>
          </div>
        </div>

        <label className="portion-food-field">
          Food name
          <input
            value={food}
            onChange={(event) => {
              setFood(event.target.value);
              setResult(null);
            }}
            disabled={loading}
            required
          />
        </label>

        <div className="portion-messages" aria-live="polite">
          {messages.map((message, index) => (
            <div
              className={`portion-message ${
                message.from === "you" ? "portion-message-user" : "portion-message-coach"
              }`}
              key={`${index}-${message.from}`}
            >
              <span>{message.from === "you" ? "You" : "Portion Coach"}</span>
              <p>{message.text}</p>
            </div>
          ))}
        </div>

        {stage === "conversation" && (
          <div className="portion-quick-replies">
            <p>How does the estimated amount look?</p>
            <div className="portion-reply-buttons">
              <button type="button" onClick={() => chooseAnswer("too little")}>
                Too little
              </button>
              <button type="button" onClick={() => chooseAnswer("about right")}>
                About right
              </button>
              <button type="button" onClick={() => chooseAnswer("too much")}>
                Too much
              </button>
            </div>
          </div>
        )}

        {stage === "correct" && (
          <form className="portion-correction-form" onSubmit={submitCorrection}>
            <label>
              Original estimate (g)
              <input
                type="number"
                min="1"
                max="10000"
                value={estimated}
                onChange={(event) => setEstimated(event.target.value)}
                required
              />
            </label>

            <label>
              Your actual portion (g)
              <input
                type="number"
                min="1"
                max="10000"
                value={corrected}
                onChange={(event) => setCorrected(event.target.value)}
                required
              />
            </label>

            <label>
              Estimate confidence: {Math.round(confidence * 100)}%
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={confidence}
                onChange={(event) => setConfidence(Number(event.target.value))}
              />
            </label>

            <button className="feature-button" disabled={loading}>
              {loading ? "Updating..." : "Confirm portion"}
            </button>
          </form>
        )}

        {error && <p className="feature-error" role="alert">{error}</p>}
      </article>

      {result && (
        <article className="feature-panel portion-result">
          <span className="portion-badge">
            {result.confidence_label} estimate confidence
          </span>
          <h2>Your portion comparison</h2>

          <div className="portion-comparison">
            <div>
              <span>Original estimate</span>
              <strong>{result.estimated_grams} g</strong>
            </div>
            <div>
              <span>Corrected portion</span>
              <strong>{result.corrected_grams} g</strong>
            </div>
          </div>

          <p>{result.message}</p>
          <p className="feature-note">{result.note}</p>

          {result.nutrition
            ? (
              <div className="portion-nutrition">
                <h3>Nutrition comparison</h3>
                {Object.entries(result.nutrition).map(([key, values]) => (
                  <div className="portion-nutrient-row" key={key}>
                    <span>{key}</span>
                    <span>{values.original} {values.unit}</span>
                    <strong>{values.corrected} {values.unit}</strong>
                  </div>
                ))}
                <p className="feature-note">
                  Values are estimates from the configured nutrition source.
                </p>
              </div>
            )
            : (
              <p className="feature-note">
                Nutrition comparison is not available yet. Connect a trusted
                food nutrition database to calculate these values.
              </p>
            )}

          <button className="feature-button" onClick={startAgain}>
            Check another portion
          </button>
        </article>
      )}
    </section>
  );
}
