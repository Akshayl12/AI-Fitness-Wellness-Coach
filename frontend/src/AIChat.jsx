
import { useState } from "react";
import { sendChatMessage, generateWorkout } from "./api";
import "./AIChat.css";

const welcomeMessage = {
  role: "assistant",
  content:
    "Hi! 👋 I'm FitBuddy, your personal AI fitness coach. Ask me about workouts, nutrition, weight loss, muscle gain, or your wellness goals. You can also generate a personalized workout plan below!",
};

export default function AIChat() {
  const [messages, setMessages] = useState([welcomeMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [workoutLoading, setWorkoutLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSend(event) {
    event.preventDefault();

    const message = input.trim();
    if (!message || loading) return;

    const history = messages.map(({ role, content }) => ({
      role,
      content,
    }));

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const reply = await sendChatMessage(message, history);

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: reply },
      ]);
    } catch (err) {
      setError(err.message || "Could not contact your AI coach.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateWorkout() {
    if (workoutLoading) return;

    setWorkoutLoading(true);
    setError("");

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: "Generate a personalized workout plan for my fitness profile.",
      },
    ]);

    try {
      const result = await generateWorkout();

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            result.workout_plan ||
            "The workout generator returned an empty plan. Please try again.",
        },
      ]);
    } catch (err) {
      setError(
        err.message ||
          "Could not generate a workout. Please check your connection and profile."
      );
    } finally {
      setWorkoutLoading(false);
    }
  }

  function startNewChat() {
    setMessages([welcomeMessage]);
    setInput("");
    setError("");
  }

  return (
    <div className="ai-chat-page">
      <header className="ai-chat-header">
        <div className="ai-chat-avatar">✦</div>

        <div className="ai-chat-title">
          <h1>FitBuddy AI</h1>
          <p>Your personal fitness & wellness coach</p>
        </div>

        <button
          type="button"
          className="ai-chat-new-button"
          onClick={startNewChat}
        >
          + New chat
        </button>
      </header>

      <div className="ai-chat-tools">
        <div>
          <strong>Your AI fitness assistant</strong>
          <p>Chat naturally or create a personalized workout.</p>
        </div>

        <button
          type="button"
          className="ai-workout-button"
          onClick={handleGenerateWorkout}
          disabled={workoutLoading || loading}
        >
          {workoutLoading ? "Creating workout..." : "🏋️ Generate Workout"}
        </button>
      </div>

      <div className="ai-chat-messages" aria-live="polite">
        {messages.map((message, index) => (
          <div
            key={`${index}-${message.role}`}
            className={`ai-chat-row ${
              message.role === "user" ? "user-row" : "assistant-row"
            }`}
          >
            {message.role === "assistant" && (
              <div className="ai-chat-small-avatar">✦</div>
            )}

            <div className={`ai-chat-bubble ${message.role}`}>
              {message.content}
            </div>
          </div>
        ))}

        {(loading || workoutLoading) && (
          <div className="ai-chat-row assistant-row">
            <div className="ai-chat-small-avatar">✦</div>
            <div className="ai-chat-bubble assistant">
              {workoutLoading
                ? "Building your personalized workout..."
                : "FitBuddy is thinking..."}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="ai-chat-error" role="alert">
          {error}
        </div>
      )}

      <form className="ai-chat-form" onSubmit={handleSend}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about workouts, nutrition, or your goals..."
          aria-label="Message your AI coach"
          disabled={loading || workoutLoading}
        />

        <button
          type="submit"
          disabled={loading || workoutLoading || !input.trim()}
        >
          {loading ? "..." : "Send ↑"}
        </button>
      </form>

      <p className="ai-chat-disclaimer">
        AI-generated guidance is an estimate, not a medical diagnosis. Consult
        a qualified healthcare professional for medical concerns.
      </p>
    </div>
  );
}
