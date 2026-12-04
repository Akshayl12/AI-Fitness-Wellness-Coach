
import { useEffect, useState } from "react";
import "./FeatureBase.css";
import "./PrivacyLocalAI.css";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function PrivacyLocalAI() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/features/privacy/status`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Could not check the AI provider status."
        );
      }

      setStatus(data);
    } catch (err) {
      setError(err.message || "Could not connect to the backend.");
      setStatus(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <section className="feature-page privacy-feature">
      <header className="feature-header">
        <span className="feature-eyebrow">
          YOUR DATA · YOUR CHOICE
        </span>

        <h1>AI Provider & Privacy</h1>

        <p>
          Check whether your application has Groq cloud AI configured.
        </p>
      </header>

      <article className="feature-panel privacy-status">
        <h2>Groq AI status</h2>

        {loading && !status ? (
          <p>Checking AI provider...</p>
        ) : status ? (
          <>
            <p>
              {status.groq_configured
                ? "The Groq API key is configured on the backend."
                : "The Groq API key has not been configured on the backend."}
            </p>

            <div>
              <span>Groq API key configured</span>
              <strong>
                {status.groq_configured ? "Yes" : "No"}
              </strong>
            </div>

            <div>
              <span>AI provider</span>
              <strong>Groq Cloud</strong>
            </div>

            <div>
              <span>Configured model</span>
              <strong>{status.configured_model || "Not specified"}</strong>
            </div>

            <div>
              <span>Provider mode</span>
              <strong>{status.mode || "Unknown"}</strong>
            </div>

            <p className="feature-note">
              {status.note}
            </p>

            <p className="feature-note">
              This status checks configuration only. It does not prove
              that the model is available or that an AI request will succeed.
            </p>
          </>
        ) : (
          <p>AI provider status is not available.</p>
        )}

        {error && (
          <p className="feature-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="feature-button"
          onClick={refresh}
          disabled={loading}
        >
          {loading ? "Checking..." : "Refresh status"}
        </button>
      </article>

      <article className="feature-panel feature-form">
        <h2>Privacy information</h2>

        <p>
          This application uses Groq cloud AI for configured AI features.
          Information included in an AI request may be sent to the cloud
          provider for processing.
        </p>

        <p className="feature-note">
          Do not enter passwords, API keys, or unnecessary sensitive
          personal information into AI prompts.
        </p>

        <p className="feature-note">
          This page displays provider information. It does not change
          privacy settings, disable cloud processing, or delete stored data.
        </p>
      </article>
    </section>
  );
}
