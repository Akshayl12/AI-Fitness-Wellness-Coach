
import { useRef, useState } from "react";
import { generateRecipes } from "./api";
import "./CookWithIngredients.css";

export default function CookWithIngredients({ onBack }) {
  const [ingredients, setIngredients] = useState("");
  const [diet, setDiet] = useState("Any");
  const [maxTime, setMaxTime] = useState("30");
  const [budget, setBudget] = useState("100");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Choose an image smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function removePhoto() {
    setPhoto(null);
    setPhotoPreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setRecipes([]);

    if (!ingredients.trim() && !photo) {
      setError("Enter your ingredients or upload a photo first.");
      return;
    }

    const parsedBudget = Number(budget);
    const parsedTime = Number(maxTime);

    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      setError("Please enter a valid budget greater than zero.");
      return;
    }

    setLoading(true);

    try {
      const data = await generateRecipes({
        ingredients: ingredients.trim(),
        dietaryPreference: diet,
        maxCookingTime: parsedTime,
        budget: parsedBudget,
        photo,
      });

      setRecipes(Array.isArray(data.recipes) ? data.recipes : []);

      if (!Array.isArray(data.recipes) || data.recipes.length === 0) {
        setError("No recipes were returned. Please try again.");
      }
    } catch (err) {
      setError(err.message || "Could not generate recipes. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cook-page">
      <header className="cook-header">
        <button
          type="button"
          className="cook-back-button"
          onClick={onBack}
        >
          ← Back to Dashboard
        </button>

        <p className="cook-eyebrow">FITLIFE · SMART NUTRITION</p>
        <h1>Cook With What You Have</h1>
        <p className="cook-subtitle">
          Turn the ingredients in your kitchen into your next meal.
        </p>
      </header>

      <section className="cook-hero">
        <div>
          <span className="cook-status-dot" />
          LESS WASTE · MORE FLAVOUR
          <h2>Your kitchen. Your ingredients. New possibilities.</h2>
          <p>
            Tell us what's available or upload a photo. We'll build recipe
            suggestions around what you have.
          </p>
        </div>
        <div className="cook-hero-icon" aria-hidden="true">
          🥗
        </div>
      </section>

      <form className="cook-form" onSubmit={handleSubmit}>
        <div className="cook-section-heading">
          <span className="cook-step-number">01</span>
          <div>
            <h2>What's in your kitchen?</h2>
            <p>Add ingredients or upload a photo of them.</p>
          </div>
        </div>

        <label className="cook-field-label" htmlFor="cook-ingredients">
          Your ingredients
        </label>
        <textarea
          id="cook-ingredients"
          value={ingredients}
          onChange={(event) => setIngredients(event.target.value)}
          placeholder="e.g. rice, tomatoes, onions, potatoes, eggs, spinach..."
          rows={4}
        />

        <div className="cook-or-divider">
          <span />
          <small>AND / OR</small>
          <span />
        </div>

        <input
          ref={fileInputRef}
          className="cook-hidden-input"
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhotoChange}
          aria-label="Upload a photo of your ingredients"
        />

        {!photoPreview ? (
          <button
            type="button"
            className="cook-upload-area"
            onClick={() => fileInputRef.current?.click()}
          >
            <span className="cook-upload-icon">＋</span>
            <strong>Upload ingredient photo</strong>
            <span>Choose a photo from your device · Max 5 MB</span>
          </button>
        ) : (
          <div className="cook-photo-preview">
            <img src={photoPreview} alt="Your uploaded ingredients" />
            <div className="cook-photo-details">
              <strong>{photo?.name}</strong>
              <span>Photo selected</span>
              <button type="button" onClick={removePhoto}>
                Remove photo
              </button>
            </div>
          </div>
        )}

        <div className="cook-section-heading cook-preferences-heading">
          <span className="cook-step-number">02</span>
          <div>
            <h2>Make it your way</h2>
            <p>Choose preferences for your recipe suggestions.</p>
          </div>
        </div>

        <div className="cook-preferences-grid">
          <label>
            Food preference
            <select
              value={diet}
              onChange={(event) => setDiet(event.target.value)}
            >
              <option>Any</option>
              <option>Vegetarian</option>
              <option>Vegan</option>
              <option>Eggetarian</option>
              <option>Non-vegetarian</option>
            </select>
          </label>

          <label>
            Maximum cooking time
            <select
              value={maxTime}
              onChange={(event) => setMaxTime(event.target.value)}
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">60 minutes</option>
            </select>
          </label>

          <label>
            Approximate budget (₹)
            <input
              type="number"
              min="1"
              max="10000"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              required
            />
          </label>
        </div>

        {error && (
          <p className="cook-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="cook-generate-button"
          disabled={loading}
        >
          {loading ? "Generating recipes..." : "✦ Find My Recipes"}
        </button>
      </form>

      {recipes.length > 0 && (
        <section className="cook-results" aria-live="polite">
          <p className="cook-eyebrow">YOUR KITCHEN, REIMAGINED</p>
          <h2>Your recipe suggestions</h2>

          {recipes.map((recipe, index) => (
            <article className="cook-recipe-card" key={`${recipe.name}-${index}`}>
              <div>
                <span className="cook-recipe-tag">
                  RECIPE {index + 1}
                </span>
                <h3>{recipe.name}</h3>
                <p>{recipe.description}</p>

                <p>
                  <strong>Cooking time:</strong>{" "}
                  {recipe.cooking_time_minutes ?? "Not specified"} minutes
                </p>

                <p>
                  <strong>Estimated cost:</strong>{" "}
                  {recipe.estimated_cost_inr != null
                    ? `₹${recipe.estimated_cost_inr}`
                    : "Not available"}
                </p>

                <h4>Ingredients</h4>
                <ul>
                  {(recipe.ingredients || []).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>

                {(recipe.additional_ingredients || []).length > 0 && (
                  <>
                    <h4>Additional ingredients</h4>
                    <ul>
                      {recipe.additional_ingredients.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}

                <h4>Cooking steps</h4>
                <ol>
                  {(recipe.steps || []).map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>

                {(recipe.tips || []).length > 0 && (
                  <>
                    <h4>Tips</h4>
                    <ul>
                      {recipe.tips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </article>
          ))}

          <p className="cook-demo-note">
            Cooking times and costs are estimates. Check ingredient labels and
            ensure food is cooked safely.
          </p>
        </section>
      )}
    </div>
  );
}
