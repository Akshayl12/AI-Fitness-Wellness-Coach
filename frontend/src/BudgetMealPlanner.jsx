
import { useState } from "react";
import { generateMealPlan } from "./api";
import "./BudgetMealPlanner.css";

export default function BudgetMealPlanner({ onBack }) {
  const [dailyBudget, setDailyBudget] = useState("200");
  const [dietPreference, setDietPreference] = useState("both");
  const [fitnessGoal, setFitnessGoal] = useState("balanced");
  const [mealsPerDay, setMealsPerDay] = useState("4");
  const [mealPlan, setMealPlan] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMealPlan(null);
    setLoading(true);

    try {
      const result = await generateMealPlan({
        dailyBudget: Number(dailyBudget),
        dietPreference,
        mealsPerDay: Number(mealsPerDay),
      });

      setMealPlan(result);
    } catch (err) {
      setError(err.message || "Could not generate your meal plan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="budget-meal-page">
      <header className="meal-page-header">
        <button
          type="button"
          className="meal-back-button"
          onClick={onBack}
        >
          ← Back to Dashboard
        </button>

        <p className="meal-eyebrow">AI FITNESS & WELLNESS COACH</p>
        <h1>Budget-Based Indian Meal Planner</h1>
        <p className="meal-subtitle">
          Eat well, meet your goals, and stay within your daily food budget.
        </p>
      </header>

      <section className="meal-budget-summary">
        <span>YOUR DAILY FOOD BUDGET</span>
        <strong>₹{dailyBudget || "0"}</strong>
        <p>Plan affordable Indian meals within your budget.</p>
      </section>

      <form className="meal-settings-form" onSubmit={handleSubmit}>
        <h2>Personalise your meal plan</h2>

        <label>
          Daily budget (₹)
          <input
            type="number"
            min="1"
            max="10000"
            value={dailyBudget}
            onChange={(event) => setDailyBudget(event.target.value)}
            required
          />
        </label>

        <label>
          Food preference
          <select
            value={dietPreference}
            onChange={(event) => setDietPreference(event.target.value)}
          >
            <option value="vegetarian">Vegetarian only</option>
            <option value="non-vegetarian">Non-vegetarian</option>
            <option value="both">Both options</option>
          </select>
        </label>

        <label>
          Fitness goal
          <select
            value={fitnessGoal}
            onChange={(event) => setFitnessGoal(event.target.value)}
          >
            <option value="balanced">Balanced healthy eating</option>
            <option value="weight-loss">Weight management</option>
            <option value="muscle-gain">Muscle gain and protein</option>
          </select>
        </label>

        <label>
          Meals per day
          <select
            value={mealsPerDay}
            onChange={(event) => setMealsPerDay(event.target.value)}
          >
            <option value="3">3 meals</option>
            <option value="4">3 meals + 1 snack</option>
            <option value="5">3 meals + 2 snacks</option>
          </select>
        </label>

        <button
          type="submit"
          className="meal-primary-button"
          disabled={loading}
        >
          {loading ? "Generating plan..." : "Generate My Meal Plan"}
        </button>

        {error && (
          <p className="meal-status-message" role="alert">
            {error}
          </p>
        )}
      </form>

      {mealPlan && (
        <section className="meal-next-step">
          <h2>Your Daily Meal Plan</h2>

          <div className="meal-results-summary">
            <p>
              Estimated total:{" "}
              <strong>₹{mealPlan.total_estimated_cost}</strong>
            </p>
            <p>
              Budget remaining:{" "}
              <strong>₹{mealPlan.remaining_budget}</strong>
            </p>
            <p>
              Estimated protein:{" "}
              <strong>{mealPlan.total_estimated_protein_g} g</strong>
            </p>
          </div>

          {mealPlan.meals.length === 0 ? (
            <p>
              No meals fit this budget and preference. Try increasing
              your budget or changing your food preference.
            </p>
          ) : (
            <div className="meal-recommendation-list">
              {mealPlan.meals.map((meal, index) => (
                <article
                  className="meal-recommendation-card"
                  key={`${meal.name}-${index}`}
                >
                  <div>
                    <span>{meal.meal_type}</span>
                    <h3>{meal.name}</h3>
                    <p>{meal.description}</p>
                    <small>
                      {meal.diet === "vegetarian"
                        ? "Vegetarian"
                        : "Non-vegetarian"}
                      {" · "}
                      Approximately {meal.protein_g} g protein
                    </small>
                  </div>
                  <strong>₹{meal.cost}</strong>
                </article>
              ))}
            </div>
          )}

          <p className="meal-status-message">{mealPlan.note}</p>
        </section>
      )}
    </main>
  );
}
