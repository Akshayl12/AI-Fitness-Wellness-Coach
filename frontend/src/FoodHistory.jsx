
import { useEffect, useState } from "react";
import "./FoodHistory.css";

const API_URL = "http://127.0.0.1:8000/food-history";

export default function FoodHistory() {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("fitness_access_token");

        if (!token) {
          throw new Error("Please sign in to view your food history.");
        }

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || "Could not load food history."
          );
        }

        if (!cancelled) {
          const records = Array.isArray(data)
            ? data
            : data.items || data.meals || [];

          setMeals(records);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <main className="food-history-page">
        <p>Loading your food history...</p>
      </main>
    );
  }

  return (
    <main className="food-history-page">
      <header className="food-history-header">
        <p className="food-history-eyebrow">SMART NUTRITION</p>
        <h1>Food History</h1>
        <p>Review your previously scanned meals and nutrition.</p>
      </header>

      {error && (
        <div className="food-history-error" role="alert">
          {error}
        </div>
      )}

      {!error && meals.length === 0 && (
        <section className="food-history-empty">
          <div className="food-history-icon">🥗</div>
          <h2>No meals saved yet</h2>
          <p>
            Scan your first meal with AI Food Scanner.
            Your saved meals will appear here.
          </p>
        </section>
      )}

      <section className="food-history-list">
        {meals.map((meal) => {
          let foods = meal.foods ?? meal.foods_json ?? [];

          if (typeof foods === "string") {
            try {
              foods = JSON.parse(foods);
            } catch {
              foods = [];
            }
          }

          const date = meal.logged_at
            ? new Date(meal.logged_at).toLocaleString()
            : "Date unavailable";

          return (
            <article
              className="food-history-card"
              key={meal.id}
            >
              <div className="food-history-card-header">
                <div>
                  <h2>{meal.meal_name || "Scanned meal"}</h2>
                  <p>{date}</p>
                </div>
                <span className="food-history-badge">
                  {meal.confidence || "Estimated"}
                </span>
              </div>

              <div className="food-history-macros">
                <div>
                  <span>Calories</span>
                  <strong>
                    {Number(meal.total_calories_kcal ?? 0)} kcal
                  </strong>
                </div>
                <div>
                  <span>Protein</span>
                  <strong>
                    {Number(meal.total_protein_g ?? 0)} g
                  </strong>
                </div>
                <div>
                  <span>Carbs</span>
                  <strong>
                    {Number(meal.total_carbs_g ?? 0)} g
                  </strong>
                </div>
                <div>
                  <span>Fat</span>
                  <strong>
                    {Number(meal.total_fat_g ?? 0)} g
                  </strong>
                </div>
              </div>

              {foods.length > 0 && (
                <details className="food-history-details">
                  <summary>View food breakdown</summary>
                  <ul>
                    {foods.map((food, index) => (
                      <li key={`${meal.id}-${index}`}>
                        <span>
                          {food.name || "Food"}
                          {food.estimated_portion
                            ? ` — ${food.estimated_portion}`
                            : ""}
                        </span>
                        <strong>
                          {Number(food.calories_kcal ?? 0)} kcal
                        </strong>
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              {meal.nutrition_tip && (
                <p className="food-history-tip">
                  ✦ {meal.nutrition_tip}
                </p>
              )}
            </article>
          );
        })}
      </section>
    </main>
  );
}
