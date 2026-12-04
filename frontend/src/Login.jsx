
import { useState } from "react";
import { loginUser } from "./api";

export default function Login({ onLoginSuccess, onShowSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginUser(email, password);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page" style={{ ...styles.page }}>
      <form onSubmit={handleSubmit} className="auth-card" style={{ ...styles.card }}>
        <h1 style={styles.title}>FIT<span style={styles.accent}>PULSE</span></h1>
        <p style={styles.subtitle}>Your personal AI fitness coach</p>

        <h2>Welcome Back</h2>
        <p style={styles.muted}>Log in to continue your fitness journey.</p>

        <label style={styles.label}>Email</label>
        <input
          style={styles.input}
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label style={styles.label}>Password</label>
        <input
          style={styles.input}
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.button} type="submit" disabled={loading}>
          {loading ? "Logging in..." : "LOG IN"}
        </button>

        <p style={styles.footer}>
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onShowSignup}
            style={styles.link}
          >
            Sign up
          </button>
        </p>
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    background: "#080a08",
    color: "#f5f5f5",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "32px",
    border: "1px solid #303a25",
    borderRadius: "16px",
    background: "#111410",
    boxSizing: "border-box",
  },
  title: { textAlign: "center", letterSpacing: "3px" },
  accent: { color: "#c7f464" },
  subtitle: { textAlign: "center", color: "#a1a79a", marginBottom: "32px" },
  muted: { color: "#a1a79a", marginBottom: "24px" },
  label: { display: "block", marginBottom: "8px", marginTop: "18px" },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #41483a",
    borderRadius: "8px",
    background: "#1b1f18",
    color: "white",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "14px",
    marginTop: "24px",
    border: "none",
    borderRadius: "8px",
    background: "#c7f464",
    color: "#111410",
    fontWeight: "bold",
    cursor: "pointer",
  },
  error: { color: "#ff7777", fontSize: "14px" },
  footer: { textAlign: "center", marginTop: "24px", color: "#a1a79a" },
  link: {
    border: "none",
    background: "none",
    color: "#c7f464",
    cursor: "pointer",
    fontWeight: "bold",
  },
};
