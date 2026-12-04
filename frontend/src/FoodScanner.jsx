
import { useEffect, useState } from "react";
import "./FoodScanner.css";

const API_URL = "http://127.0.0.1:8000/food-scanner/analyze";

const formatNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString(undefined, { maximumFractionDigits: 1 })
    : "0";
};

export default function FoodScanner() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFile(event) {
    const selected = event.target.files?.[0];
    event.target.value = "";

    if (!selected) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setError("Please choose a JPG, PNG, or WebP image.");
      return;
    }

    if (selected.size > 8 * 1024 * 1024) {
      setError("Please choose an image smaller than 8 MB.");
      return;
    }

    setFile(selected);
    setResult(null);
    setError("");
  }

  async function analyzeMeal(event) {
    event.preventDefault();
    if (!file || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

   
const token = localStorage.getItem("fitness_access_token");

if (!token) {
  throw new Error("Please log in before scanning a meal.");
}

const response = await fetch(API_URL, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
});

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Meal analysis failed.");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Could not connect to the food scanner.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="food-scanner">
      <header className="food-scanner-heading">
        <div>
          <p className="food-eyebrow">SMART NUTRITION</p>
          <h1>AI Food Scanner</h1>
          <p>Upload a meal photo to estimate its nutrition.</p>
        </div>
        <span className="food-heading-icon">🥗</span>
      </header>

      <form className="food-upload-card" onSubmit={analyzeMeal}>
        <label className="food-upload-area">
          {preview ? (
            <img src={preview} alt="Selected meal" className="food-preview" />
          ) : (
            <div className="food-placeholder">
              <span className="food-plus">＋</span>
              <strong>Choose a meal photo</strong>
              <span>JPG, PNG or WebP · Maximum 8 MB</span>
            </div>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            disabled={loading}
          />
        </label>

        <div className="food-actions">
          <label className="food-secondary-button">
            {file ? "Choose another photo" : "Select photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFile}
              disabled={loading}
            />
          </label>

          <button
            className="food-primary-button"
            type="submit"
            disabled={!file || loading}
          >
            {loading ? "Analyzing meal..." : "✦ Analyze nutrition"}
          </button>
        </div>

        {loading && (
          <p className="food-status" role="status">
            Your local AI is analyzing the meal. This may take a little while.
          </p>
        )}

        {error && <p className="food-error" role="alert">{error}</p>}
      </form>

      {result && (
        <section className="food-results" aria-live="polite">
          <div className="food-result-heading">
            <div>
              <p className="food-eyebrow">YOUR RESULTS</p>
              <h2>{result.meal_name || "Meal analysis"}</h2>
            </div>
            <button
              type="button"
              className="food-reset-button"
              onClick={() => {
                setFile(null);
                setResult(null);
                setError("");
              }}
            >
              Scan another
            </button>
          </div>

          <div className="food-calorie-card">
            <span>Estimated calories</span>
            <strong>{formatNumber(result.total_calories_kcal)} <small>kcal</small></strong>
            <span className="food-confidence">
              Confidence: {result.confidence || "low"}
            </span>
          </div>

          <div className="food-macros">
            <div><span>Protein</span><strong>{formatNumber(result.total_protein_g)} g</strong></div>
            <div><span>Carbs</span><strong>{formatNumber(result.total_carbs_g)} g</strong></div>
            <div><span>Fat</span><strong>{formatNumber(result.total_fat_g)} g</strong></div>
          </div>

          <div className="food-breakdown">
            <h3>Food breakdown</h3>
            {Array.isArray(result.foods) && result.foods.length > 0 ? (
              <div className="food-table-scroll">
                <table>
                  <thead>
                    <tr><th>Food</th><th>Portion</th><th>Calories</th></tr>
                  </thead>
                  <tbody>
                    {result.foods.map((food, index) => (
                      <tr key={`${food.name}-${index}`}>
                        <td>
                          <strong>{food.name}</strong>
                          <span className="food-row-macros">
                            P {formatNumber(food.protein_g)} g · C {formatNumber(food.carbs_g)} g · F {formatNumber(food.fat_g)} g
                          </span>
                        </td>
                        <td>{food.estimated_portion || "Uncertain"}</td>
                        <td>{formatNumber(food.calories_kcal)} kcal</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>No clear food items identified. Try a clearer photo.</p>
            )}
          </div>

          {result.notes && (
            <div className="food-info">
              <strong>Estimation notes</strong>
              <p>{result.notes}</p>
            </div>
          )}

          {result.nutrition_tip && (
            <div className="food-tip">
              <strong>✦ Nutrition tip</strong>
              <p>{result.nutrition_tip}</p>
            </div>
          )}

          <p className="food-disclaimer">
            Nutrition and portion sizes are estimates from a photo, not exact measurements.
          </p>
        </section>
      )}
    </section>
  );
}
