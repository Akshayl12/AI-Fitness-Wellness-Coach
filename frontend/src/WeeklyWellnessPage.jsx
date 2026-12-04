import "./WeeklyWellnessPage.css";
import { useEffect, useState } from "react";
import {
  getWeeklyWellnessAnalysis,
  saveWellnessLog,
} from "./api";
function WeeklyWellnessPage({ onBack }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sleepHours, setSleepHours] = useState("7.5");
const [waterLiters, setWaterLiters] = useState("2");
const [mood, setMood] = useState("Good");
const [energyLevel, setEnergyLevel] = useState("7");
const [stressLevel, setStressLevel] = useState("3");
const [notes, setNotes] = useState("");
const [saving, setSaving] = useState(false);
const [saveMessage, setSaveMessage] = useState("");
  async function loadAnalysis() {
    setLoading(true);
    setError("");

    try {
      const result = await getWeeklyWellnessAnalysis();
      setAnalysis(result);
    } catch (err) {
      setError(err.message || "Could not load weekly wellness analysis.");
    } finally {
      setLoading(false);
    }
  }

async function handleSaveWellness(event) {
  event.preventDefault();
  setSaving(true);
  setSaveMessage("");
  setError("");

  try {
    await saveWellnessLog({
      sleep_hours: Number(sleepHours),
      water_liters: Number(waterLiters),
      mood,
      energy_level: Number(energyLevel),
      stress_level: Number(stressLevel),
      notes,
    });

    setSaveMessage("Wellness check-in saved successfully!");
    setNotes("");
    await loadAnalysis();
  } catch (err) {
    setError(err.message || "Could not save wellness check-in.");
  } finally {
    setSaving(false);
  }
}

  useEffect(() => {
    loadAnalysis();
  }, []);

  const summary = analysis?.summary;
  const averages = summary?.averages;

  function displayValue(value, unit = "") {
    return value == null ? "Not enough data yet" : `${value}${unit}`;
  }

  return (
    <div className="weekly-wellness-page">
      <button type="button" onClick={onBack}>
        ← Back
      </button>

      <h1>Weekly Wellness</h1>
      <p>Your wellness patterns from the last 7 days.</p>

      <button type="button" onClick={loadAnalysis} disabled={loading}>
        {loading ? "Refreshing..." : "Refresh analysis"}
      </button>
        
<h2>Daily Wellness Check-in</h2>
<p>Record your measurements to discover your weekly wellness patterns.</p>

<form onSubmit={handleSaveWellness}>
  <label>
    Sleep (hours)
    <input
      type="number"
      min="0"
      max="24"
      step="0.5"
      value={sleepHours}
      onChange={(event) => setSleepHours(event.target.value)}
      required
    />
  </label>

  <label>
    Water (litres)
    <input
      type="number"
      min="0"
      max="20"
      step="0.1"
      value={waterLiters}
      onChange={(event) => setWaterLiters(event.target.value)}
      required
    />
  </label>

  <label>
    Mood
    <select value={mood} onChange={(event) => setMood(event.target.value)}>
      <option value="Great">Great</option>
      <option value="Good">Good</option>
      <option value="Okay">Okay</option>
      <option value="Low">Low</option>
      <option value="Bad">Bad</option>
    </select>
  </label>

  <label>
    Energy level (1–10)
    <input
      type="number"
      min="1"
      max="10"
      value={energyLevel}
      onChange={(event) => setEnergyLevel(event.target.value)}
      required
    />
  </label>

  <label>
    Stress level (1–10)
    <input
      type="number"
      min="1"
      max="10"
      value={stressLevel}
      onChange={(event) => setStressLevel(event.target.value)}
      required
    />
  </label>

  <label>
    Notes (optional)
    <textarea
      value={notes}
      onChange={(event) => setNotes(event.target.value)}
      placeholder="How are you feeling today?"
    />
  </label>

  <button type="submit" disabled={saving}>
    {saving ? "Saving..." : "Save check-in"}
  </button>

  {saveMessage && <p role="status">{saveMessage}</p>}
</form>

      {loading && <p>Loading your weekly analysis...</p>}

      {error && (
        <div role="alert">
          <p>{error}</p>
          <p>Check that you are logged in and the backend is running.</p>
        </div>
      )}

      {!loading && !error && summary && (
        <>
          <h2>Your recorded activity</h2>

          <div className="weekly-wellness-stats">
            <article>
              <h3>Check-ins</h3>
              <p>{summary.wellness_entries_count}</p>
            </article>

            <article>
              <h3>Workout plans</h3>
              <p>{summary.workout_plans_count}</p>
            </article>

            <article>
              <h3>Completed workouts</h3>
              <p>{summary.completed_workouts_count}</p>
            </article>

            <article>
              <h3>Food logs</h3>
              <p>{summary.food_logs_count}</p>
            </article>
          </div>

          <h2>Weekly averages</h2>
          <ul>
            <li>Sleep: {displayValue(averages.sleep_hours, " hours")}</li>
            <li>Water: {displayValue(averages.water_liters, " L")}</li>
            <li>Energy level: {displayValue(averages.energy_level, " / 10")}</li>
            <li>Stress level: {displayValue(averages.stress_level, " / 10")}</li>
            <li>
              Calories per food log:{" "}
              {displayValue(averages.calories_per_food_log, " kcal")}
            </li>
            <li>
              Protein per food log:{" "}
              {displayValue(averages.protein_g_per_food_log, " g")}
            </li>
          </ul>

          <p>
            Most common mood: {summary.most_common_mood || "Not enough data yet"}
          </p>

          <h2>Pattern findings</h2>
          <ul>
            {summary.findings.map((finding, index) => (
              <li key={`${index}-${finding}`}>{finding}</li>
            ))}
          </ul>

          <h2>AI wellness insights</h2>
          <p>{analysis.ai_insights}</p>

          {!analysis.ai_available && (
            <p>Showing rule-based findings because AI insights are unavailable.</p>
          )}
        </>
      )}
    </div>
  );
}

export default WeeklyWellnessPage;
