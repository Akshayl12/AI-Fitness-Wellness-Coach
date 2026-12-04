
import { useEffect, useState } from "react";
import "./FeatureBase.css";
import "./PrivacyLocalAI.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function PrivacyLocalAI() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [localPreferred, setLocalPreferred] = useState(true);
  const [cloudFallback, setCloudFallback] = useState(false);

  async function refresh() {
    setError("");
    try {
      const response = await fetch(`${API}/features/privacy/status`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not check local AI.");
      setStatus(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <section className="feature-page privacy-feature">
      <header className="feature-header">
        <span className="feature-eyebrow">YOUR DATA · YOUR CHOICE</span>
        <h1>Privacy-First Local AI</h1>
        <p>Check whether your configured Ollama model is available locally.</p>
      </header>

      <article className="feature-panel privacy-status">
        <h2>Local model status</h2>
        {status ? (
          <>
            <p>{status.mode === "local"
              ? "Your configured model is available in Ollama."
              : "Your configured model is not currently available."}</p>
            <div><span>Ollama reachable</span><strong>{status.ollama_reachable ? "Yes" : "No"}</strong></div>
            <div><span>Model</span><strong>{status.configured_model}</strong></div>
            <div><span>Model installed</span><strong>{status.model_available ? "Yes" : "No"}</strong></div>
            <p className="feature-note">{status.note}</p>
          </>
        ) : <p>Checking local model...</p>}
        {error && <p className="feature-error" role="alert">{error}</p>}
        <button className="feature-button" onClick={refresh}>Refresh status</button>
      </article>

      <article className="feature-panel feature-form">
        <h2>Privacy preferences (demo)</h2>
        <label className="privacy-toggle">
          <input type="checkbox" checked={localPreferred}
            onChange={(e) => setLocalPreferred(e.target.checked)} />
          Prefer local AI
        </label>
        <label className="privacy-toggle">
          <input type="checkbox" checked={cloudFallback}
            onChange={(e) => setCloudFallback(e.target.checked)} />
          Allow cloud fallback
        </label>
        <p className="feature-note">
          These switches currently change only this screen. They do not change
          backend routing or save settings. Cloud fallback should remain disabled
          until explicitly implemented and disclosed.
        </p>
        <button className="feature-button" onClick={() => {
          setLocalPreferred(true);
          setCloudFallback(false);
        }}>
          Restore privacy-first defaults
        </button>
      </article>
    </section>
  );
}
