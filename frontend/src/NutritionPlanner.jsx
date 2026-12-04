
import React, { useEffect, useMemo, useState } from "react";
import "./NutritionPlanner.css";

const MEALS = ["Breakfast", "Lunch", "Snacks", "Dinner"];

const DEFAULT_PROFILE = {
  name: "",
  age: "25",
  gender: "Female",
  weight: "60",
  height: "165",
  activity: "moderate",
  goal: "maintain",
  diet: "Vegetarian",
};

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

/*
 * Nutrition values are estimates per defined serving.
 * Values can vary with ingredients, recipe and cooking method.
 */
const FOOD_DATA = {
  Vegetarian: {
    Breakfast: [
      { name: "Idli", calories: 39, protein: 2, carbs: 8, fat: 0.1, serving: "1 medium idli" },
      { name: "Plain Dosa", calories: 168, protein: 4, carbs: 27, fat: 5, serving: "1 medium dosa" },
      { name: "Poha", calories: 250, protein: 5, carbs: 45, fat: 6, serving: "1 bowl (approximately 200 g)" },
      { name: "Upma", calories: 200, protein: 5, carbs: 32, fat: 6, serving: "1 bowl (approximately 200 g)" },
      { name: "Oats", calories: 150, protein: 5, carbs: 27, fat: 3, serving: "1 prepared bowl" },
      { name: "Milk", calories: 122, protein: 8, carbs: 12, fat: 5, serving: "1 cup (250 ml)" },
      { name: "Banana", calories: 105, protein: 1.3, carbs: 27, fat: 0.4, serving: "1 medium banana" },
    ],
    Lunch: [
      { name: "Chapati", calories: 120, protein: 3, carbs: 20, fat: 3, serving: "1 medium chapati" },
      { name: "Steamed Rice", calories: 205, protein: 4, carbs: 45, fat: 0.4, serving: "1 cooked cup" },
      { name: "Dal", calories: 150, protein: 9, carbs: 24, fat: 3, serving: "1 bowl (approximately 200 ml)" },
      { name: "Paneer Curry", calories: 265, protein: 14, carbs: 10, fat: 19, serving: "1 bowl (approximately 200 g)" },
      { name: "Mixed Vegetable Curry", calories: 180, protein: 4, carbs: 20, fat: 9, serving: "1 bowl (approximately 200 g)" },
      { name: "Curd", calories: 98, protein: 5, carbs: 7, fat: 5, serving: "1 small bowl (approximately 150 g)" },
      { name: "Salad", calories: 50, protein: 2, carbs: 10, fat: 0.5, serving: "1 bowl (approximately 150 g)" },
    ],
    Snacks: [
      { name: "Apple", calories: 95, protein: 0.5, carbs: 25, fat: 0.3, serving: "1 medium apple" },
      { name: "Almonds", calories: 164, protein: 6, carbs: 6, fat: 14, serving: "1 handful (approximately 28 g)" },
      { name: "Peanuts", calories: 166, protein: 7, carbs: 6, fat: 14, serving: "1 handful (approximately 28 g)" },
      { name: "Sprouts", calories: 100, protein: 7, carbs: 18, fat: 1, serving: "1 bowl (approximately 150 g)" },
      { name: "Buttermilk", calories: 40, protein: 3, carbs: 5, fat: 1, serving: "1 glass (250 ml)" },
      { name: "Roasted Chana", calories: 120, protein: 6, carbs: 20, fat: 2, serving: "1 serving (approximately 30 g)" },
    ],
    Dinner: [
      { name: "Chapati", calories: 120, protein: 3, carbs: 20, fat: 3, serving: "1 medium chapati" },
      { name: "Vegetable Khichdi", calories: 220, protein: 8, carbs: 38, fat: 5, serving: "1 bowl (approximately 250 g)" },
      { name: "Dal", calories: 150, protein: 9, carbs: 24, fat: 3, serving: "1 bowl (approximately 200 ml)" },
      { name: "Paneer Bhurji", calories: 250, protein: 16, carbs: 8, fat: 18, serving: "1 bowl (approximately 200 g)" },
      { name: "Vegetable Soup", calories: 90, protein: 3, carbs: 15, fat: 2, serving: "1 bowl (approximately 250 ml)" },
      { name: "Curd", calories: 98, protein: 5, carbs: 7, fat: 5, serving: "1 small bowl (approximately 150 g)" },
    ],
  },

  "Non-Vegetarian": {
    Breakfast: [
      { name: "Boiled Eggs", calories: 78, protein: 6, carbs: 0.6, fat: 5, serving: "1 large egg" },
      { name: "Omelette", calories: 154, protein: 11, carbs: 2, fat: 11, serving: "1 two-egg omelette" },
      { name: "Plain Dosa", calories: 168, protein: 4, carbs: 27, fat: 5, serving: "1 medium dosa" },
      { name: "Oats", calories: 150, protein: 5, carbs: 27, fat: 3, serving: "1 prepared bowl" },
      { name: "Milk", calories: 122, protein: 8, carbs: 12, fat: 5, serving: "1 cup (250 ml)" },
      { name: "Banana", calories: 105, protein: 1.3, carbs: 27, fat: 0.4, serving: "1 medium banana" },
    ],
    Lunch: [
      { name: "Chapati", calories: 120, protein: 3, carbs: 20, fat: 3, serving: "1 medium chapati" },
      { name: "Steamed Rice", calories: 205, protein: 4, carbs: 45, fat: 0.4, serving: "1 cooked cup" },
      { name: "Chicken Curry", calories: 260, protein: 25, carbs: 8, fat: 14, serving: "1 bowl (approximately 200 g)" },
      { name: "Grilled Chicken", calories: 220, protein: 35, carbs: 0, fat: 8, serving: "1 serving (approximately 120 g)" },
      { name: "Fish Curry", calories: 210, protein: 22, carbs: 7, fat: 10, serving: "1 bowl (approximately 200 g)" },
      { name: "Curd", calories: 98, protein: 5, carbs: 7, fat: 5, serving: "1 small bowl (approximately 150 g)" },
      { name: "Salad", calories: 50, protein: 2, carbs: 10, fat: 0.5, serving: "1 bowl (approximately 150 g)" },
    ],
    Snacks: [
      { name: "Boiled Eggs", calories: 78, protein: 6, carbs: 0.6, fat: 5, serving: "1 large egg" },
      { name: "Apple", calories: 95, protein: 0.5, carbs: 25, fat: 0.3, serving: "1 medium apple" },
      { name: "Almonds", calories: 164, protein: 6, carbs: 6, fat: 14, serving: "1 handful (approximately 28 g)" },
      { name: "Peanuts", calories: 166, protein: 7, carbs: 6, fat: 14, serving: "1 handful (approximately 28 g)" },
      { name: "Buttermilk", calories: 40, protein: 3, carbs: 5, fat: 1, serving: "1 glass (250 ml)" },
      { name: "Roasted Chana", calories: 120, protein: 6, carbs: 20, fat: 2, serving: "1 serving (approximately 30 g)" },
    ],
    Dinner: [
      { name: "Chapati", calories: 120, protein: 3, carbs: 20, fat: 3, serving: "1 medium chapati" },
      { name: "Steamed Rice", calories: 205, protein: 4, carbs: 45, fat: 0.4, serving: "1 cooked cup" },
      { name: "Grilled Chicken", calories: 220, protein: 35, carbs: 0, fat: 8, serving: "1 serving (approximately 120 g)" },
      { name: "Chicken Curry", calories: 260, protein: 25, carbs: 8, fat: 14, serving: "1 bowl (approximately 200 g)" },
      { name: "Fish Curry", calories: 210, protein: 22, carbs: 7, fat: 10, serving: "1 bowl (approximately 200 g)" },
      { name: "Vegetable Soup", calories: 90, protein: 3, carbs: 15, fat: 2, serving: "1 bowl (approximately 250 ml)" },
    ],
  },
};

/*
 * Food photos use remote Unsplash images.
 * The food emoji is displayed if an image cannot be loaded.
 */
const FOOD_IMAGES = {
  Idli: "photo-1589301760014-d929f3979dbc",
  "Plain Dosa": "photo-1668236543090-82eba5ee5976",
  Poha: "photo-1601050690597-df0568f70950",
  Upma: "photo-1547592180-85f173990554",
Oats: "photo-1510776478953-fa4dc5de04ca",
  Milk: "photo-1563636619-e9143da7973b",
  Banana: "photo-1571771894821-ce9b6c11b08e",
  Chapati: "photo-1610192244261-3f33de3f55e4",
  "Steamed Rice": "photo-1512058564366-18510be2db19",
  Dal: "photo-1546833999-b9f581a1996d",
  "Paneer Curry": "photo-1631452180519-c014fe946bc7",
  "Mixed Vegetable Curry": "photo-1547592180-85f173990554",
  Curd: "photo-1488477181946-6428a0291777",
  Salad: "photo-1512621776951-a57141f2eefd",
  Apple: "photo-1560806887-1e4cd0b6cbd6",
  Almonds: "photo-1508061253366-f7da158b6d46",
  Peanuts: "photo-1567892737950-30c4db37cd89",
  Sprouts: "photo-1512621776951-a57141f2eefd",
  Buttermilk: "photo-1550583724-b2692b85b150",
  "Roasted Chana": "photo-1599599810694-b5b37304c6b1",
  "Vegetable Khichdi": "photo-1547592180-85f173990554",
  "Paneer Bhurji": "photo-1631452180519-c014fe946bc7",
  "Vegetable Soup": "photo-1547592180-85f173990554",
  "Boiled Eggs": "photo-1525351484163-7529414344d8",
  Omelette: "photo-1525351484163-7529414344d8",
  "Chicken Curry": "photo-1603894584373-5ac82b2ae398",
  "Grilled Chicken": "photo-1532550907401-a500c9a57435",
  "Fish Curry": "photo-1519708227418-c8fd9a32b7a2",
};

const FOOD_EMOJI = {
  Idli: "🍚",
  "Plain Dosa": "🥞",
  Poha: "🥣",
  Upma: "🥣",
  Oats: "🥣",
  Milk: "🥛",
  Banana: "🍌",
  Chapati: "🫓",
  "Steamed Rice": "🍚",
  Dal: "🥣",
  "Paneer Curry": "🍛",
  "Mixed Vegetable Curry": "🥗",
  Curd: "🥛",
  Salad: "🥗",
  Apple: "🍎",
  Almonds: "🥜",
  Peanuts: "🥜",
  Sprouts: "🥗",
  Buttermilk: "🥛",
  "Roasted Chana": "🥜",
  "Vegetable Khichdi": "🍲",
  "Paneer Bhurji": "🍛",
  "Vegetable Soup": "🍲",
  "Boiled Eggs": "🥚",
  Omelette: "🍳",
  "Chicken Curry": "🍛",
  "Grilled Chicken": "🍗",
  "Fish Curry": "🐟",
};

function getFoodImage(name) {
  const imageId = FOOD_IMAGES[name];

  return imageId
    ? `https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=500&q=75`
    : "";
}

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function readStoredValue(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveStoredValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The application remains usable for the current session if storage fails.
  }
}

function calculateCalorieTarget(profile) {
  const age = Number(profile.age);
  const weight = Number(profile.weight);
  const height = Number(profile.height);

  if (
    !Number.isFinite(age) ||
    !Number.isFinite(weight) ||
    !Number.isFinite(height) ||
    age < 18 ||
    age > 120 ||
    weight < 20 ||
    weight > 500 ||
    height < 100 ||
    height > 250
  ) {
    return 2000;
  }

  const bmr =
    10 * weight +
    6.25 * height -
    5 * age +
    (profile.gender === "Male" ? 5 : -161);

  let target = bmr * (ACTIVITY_MULTIPLIERS[profile.activity] || 1.55);

  if (profile.goal === "lose") target -= 400;
  if (profile.goal === "gain") target += 300;

  // An estimate only; this is not a medically prescribed calorie target.
  return Math.max(1200, Math.round(target));
}

function getFoodTotals(items) {
  return items.reduce(
    (totals, item) => {
      const quantity = Number(item.quantity) || 0;

      totals.calories += (Number(item.calories) || 0) * quantity;
      totals.protein += (Number(item.protein) || 0) * quantity;
      totals.carbs += (Number(item.carbs) || 0) * quantity;
      totals.fat += (Number(item.fat) || 0) * quantity;

      return totals;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

function formatNumber(value) {
  return Math.round(value * 10) / 10;
}

function makeFoodId(diet, meal, name) {
  return `${diet}__${meal}__${name}`;
}

function validateProfile(profile) {
  const age = Number(profile.age);
  const weight = Number(profile.weight);
  const height = Number(profile.height);

  if (profile.age.trim() === "" || !Number.isFinite(age) || age < 18 || age > 120) {
    return "Please enter an age between 18 and 120.";
  }

  if (profile.weight.trim() === "" || !Number.isFinite(weight) || weight < 20 || weight > 500) {
    return "Please enter a weight between 20 and 500 kg.";
  }

  if (profile.height.trim() === "" || !Number.isFinite(height) || height < 100 || height > 250) {
    return "Please enter a height between 100 and 250 cm.";
  }

  return "";
}

export default function NutritionPlanner() {
  const [profile, setProfile] = useState(() =>
    readStoredValue("nutritionPlannerProfile", DEFAULT_PROFILE)
  );

  const [activeMeal, setActiveMeal] = useState("Breakfast");
  const [selectedDate, setSelectedDate] = useState(getTodayKey);

  /*
   * New storage format:
   * {
   *   "YYYY-MM-DD": {
   *     Breakfast: [],
   *     Lunch: [],
   *     Snacks: [],
   *     Dinner: []
   *   }
   * }
   *
   * Migrate the previous single-day food log into today's date once.
   */
  const [dailyLogs, setDailyLogs] = useState(() => {
    const stored = readStoredValue("nutritionPlannerDailyLogs", null);

    if (stored && typeof stored === "object") {
      return stored;
    }

    const oldLog = readStoredValue("nutritionPlannerFoodLog", {});

    const migratedLog = {
      [getTodayKey()]: {
        Breakfast: oldLog.Breakfast || [],
        Lunch: oldLog.Lunch || [],
        Snacks: oldLog.Snacks || [],
        Dinner: oldLog.Dinner || [],
      },
    };

    return migratedLog;
  });

  const [pendingFoods, setPendingFoods] = useState(() =>
    readStoredValue("nutritionPlannerPendingFoods", {})
  );

  const [confirmedMealsByDate, setConfirmedMealsByDate] = useState(() =>
    readStoredValue("nutritionPlannerConfirmedMealsByDate", {})
  );

  const [search, setSearch] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  const calorieTarget = useMemo(
    () => calculateCalorieTarget(profile),
    [profile]
  );

  const currentDayLog = dailyLogs[selectedDate] || {};
  const savedItems = currentDayLog[activeMeal] || [];
  const pendingItems = pendingFoods[activeMeal] || [];
  const confirmedMeals = confirmedMealsByDate[selectedDate] || [];

  const savedTotals = useMemo(
    () => getFoodTotals(MEALS.flatMap((meal) => currentDayLog[meal] || [])),
    [currentDayLog]
  );

  const mealTotals = useMemo(
    () => getFoodTotals(savedItems),
    [savedItems]
  );

  const pendingTotals = useMemo(
    () => getFoodTotals(pendingItems),
    [pendingItems]
  );

  const allFoodItems = FOOD_DATA[profile.diet] || FOOD_DATA.Vegetarian;
  const availableFoods = allFoodItems[activeMeal] || [];

  const filteredFoods = availableFoods.filter((food) =>
    food.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  useEffect(() => {
    saveStoredValue("nutritionPlannerProfile", profile);
  }, [profile]);

  useEffect(() => {
    saveStoredValue("nutritionPlannerDailyLogs", dailyLogs);
  }, [dailyLogs]);

  useEffect(() => {
    saveStoredValue("nutritionPlannerPendingFoods", pendingFoods);
  }, [pendingFoods]);

  useEffect(() => {
    saveStoredValue(
      "nutritionPlannerConfirmedMealsByDate",
      confirmedMealsByDate
    );
  }, [confirmedMealsByDate]);

  // Remove old-format storage after the new format has been established.
  useEffect(() => {
    try {
      localStorage.removeItem("nutritionPlannerFoodLog");
      localStorage.removeItem("nutritionPlannerConfirmedMeals");
    } catch {
      // Ignore unavailable storage.
    }
  }, []);

  function updateProfile(field, value) {
    setProfile((previous) => ({ ...previous, [field]: value }));
    setProfileError("");
    setProfileSaved(false);
  }

  function saveProfile() {
    const error = validateProfile(profile);

    if (error) {
      setProfileError(error);
      setProfileSaved(false);
      return;
    }

    setProfileError("");
    setProfileSaved(true);
    saveStoredValue("nutritionPlannerProfile", profile);
  }

  function addFood(food) {
    const foodId = makeFoodId(profile.diet, activeMeal, food.name);

    setPendingFoods((previous) => {
      const currentFoods = previous[activeMeal] || [];
      const existing = currentFoods.find((item) => item.id === foodId);

      const updated = existing
        ? currentFoods.map((item) =>
            item.id === foodId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [
            ...currentFoods,
            {
              ...food,
              id: foodId,
              quantity: 1,
              diet: profile.diet,
              meal: activeMeal,
            },
          ];

      return { ...previous, [activeMeal]: updated };
    });
  }

  function changePendingQuantity(foodId, change) {
    setPendingFoods((previous) => {
      const currentFoods = previous[activeMeal] || [];

      const updated = currentFoods
        .map((item) =>
          item.id === foodId
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0);

      return { ...previous, [activeMeal]: updated };
    });
  }

  function removePendingFood(foodId) {
    setPendingFoods((previous) => ({
      ...previous,
      [activeMeal]: (previous[activeMeal] || []).filter(
        (item) => item.id !== foodId
      ),
    }));
  }

  function confirmMeal() {
    if (pendingItems.length === 0) {
      window.alert("Add at least one food before confirming this meal.");
      return;
    }

    setDailyLogs((previous) => {
      const day = previous[selectedDate] || {};
      const existingItems = day[activeMeal] || [];
      const mergedItems = existingItems.map((item) => ({ ...item }));

      pendingItems.forEach((pendingItem) => {
        const index = mergedItems.findIndex(
          (item) => item.id === pendingItem.id
        );

        if (index >= 0) {
          mergedItems[index] = {
            ...mergedItems[index],
            quantity:
              Number(mergedItems[index].quantity) +
              Number(pendingItem.quantity),
          };
        } else {
          mergedItems.push({ ...pendingItem });
        }
      });

      return {
        ...previous,
        [selectedDate]: {
          ...day,
          [activeMeal]: mergedItems,
        },
      };
    });

    setConfirmedMealsByDate((previous) => {
      const current = previous[selectedDate] || [];

      return {
        ...previous,
        [selectedDate]: current.includes(activeMeal)
          ? current
          : [...current, activeMeal],
      };
    });

    setPendingFoods((previous) => ({
      ...previous,
      [activeMeal]: [],
    }));

    const currentIndex = MEALS.indexOf(activeMeal);

    if (currentIndex < MEALS.length - 1) {
      setActiveMeal(MEALS[currentIndex + 1]);
    }

    setSearch("");
  }

  function removeSavedFood(mealName, foodId) {
    setDailyLogs((previous) => {
      const day = previous[selectedDate] || {};

      return {
        ...previous,
        [selectedDate]: {
          ...day,
          [mealName]: (day[mealName] || []).filter(
            (item) => item.id !== foodId
          ),
        },
      };
    });
  }

  function resetSelectedDay() {
    const confirmed = window.confirm(
      `Clear all confirmed foods for ${selectedDate}? This cannot be undone.`
    );

    if (!confirmed) return;

    setDailyLogs((previous) => ({
      ...previous,
      [selectedDate]: {
        Breakfast: [],
        Lunch: [],
        Snacks: [],
        Dinner: [],
      },
    }));

    setConfirmedMealsByDate((previous) => ({
      ...previous,
      [selectedDate]: [],
    }));

    setPendingFoods((previous) => ({
      ...previous,
      Breakfast: [],
      Lunch: [],
      Snacks: [],
      Dinner: [],
    }));

    setActiveMeal("Breakfast");
    setSearch("");
  }

  function changeDietPreference(value) {
    updateProfile("diet", value);

    // Prevent pending foods from a previous diet appearing in the new diet.
    setPendingFoods((previous) => ({
      ...previous,
      Breakfast: [],
      Lunch: [],
      Snacks: [],
      Dinner: [],
    }));
  }

  const progress = Math.min(
    100,
    Math.round((savedTotals.calories / calorieTarget) * 100)
  );

  const remainingCalories = Math.round(
    calorieTarget - savedTotals.calories
  );

  return (
    <main className="nutrition-planner">
      <header className="planner-header">
        <div>
          <h1>Nutrition Planner</h1>
          <p>Plan your meals and track your daily nutrition.</p>
        </div>

        <button
          className="reset-button"
          type="button"
          onClick={resetSelectedDay}
        >
          Reset Selected Day
        </button>
      </header>

      <section className="profile-section">
        <h2>Your Profile</h2>
        <p>
          Your details help estimate a daily calorie target. They are stored
          in this browser on this device.
        </p>

        <div className="profile-grid">
          <label>
            Name
            <input
              type="text"
              value={profile.name}
              maxLength={80}
              onChange={(event) =>
                updateProfile("name", event.target.value)
              }
              placeholder="Enter your name"
            />
          </label>

          <label>
            Age (18–120)
            <input
              type="number"
              min="18"
              max="120"
              value={profile.age}
              onChange={(event) =>
                updateProfile("age", event.target.value)
              }
            />
          </label>

          <label>
            Gender
            <select
              value={profile.gender}
              onChange={(event) =>
                updateProfile("gender", event.target.value)
              }
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
            </select>
          </label>

          <label>
            Weight (20–500 kg)
            <input
              type="number"
              min="20"
              max="500"
              step="0.1"
              value={profile.weight}
              onChange={(event) =>
                updateProfile("weight", event.target.value)
              }
            />
          </label>

          <label>
            Height (100–250 cm)
            <input
              type="number"
              min="100"
              max="250"
              step="0.1"
              value={profile.height}
              onChange={(event) =>
                updateProfile("height", event.target.value)
              }
            />
          </label>

          <label>
            Activity Level
            <select
              value={profile.activity}
              onChange={(event) =>
                updateProfile("activity", event.target.value)
              }
            >
              <option value="sedentary">Sedentary</option>
              <option value="light">Lightly active</option>
              <option value="moderate">Moderately active</option>
              <option value="active">Very active</option>
              <option value="veryActive">Extra active</option>
            </select>
          </label>

          <label>
            Goal
            <select
              value={profile.goal}
              onChange={(event) =>
                updateProfile("goal", event.target.value)
              }
            >
              <option value="lose">Lose weight</option>
              <option value="maintain">Maintain weight</option>
              <option value="gain">Gain weight</option>
            </select>
          </label>

          <label>
            Diet Preference
            <select
              value={profile.diet}
              onChange={(event) =>
                changeDietPreference(event.target.value)
              }
            >
              <option value="Vegetarian">Vegetarian</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
            </select>
          </label>
        </div>

        {profileError && (
          <p className="profile-error" role="alert">
            {profileError}
          </p>
        )}

        {profileSaved && (
          <p className="profile-success" role="status">
            Profile details saved in this browser.
          </p>
        )}

        <button
          type="button"
          className="confirm-meal-button"
          onClick={saveProfile}
        >
          Validate and Save Profile
        </button>
      </section>

      <section className="calorie-section">
        <h2>Daily Calorie Tracker</h2>

        <label className="date-selector">
          Select tracking date
          <input
            type="date"
            value={selectedDate}
            max={getTodayKey()}
            onChange={(event) => {
              if (event.target.value) {
                setSelectedDate(event.target.value);
                setSearch("");
              }
            }}
          />
        </label>

        <p className="nutrition-note">
          Tracking date: <strong>{selectedDate}</strong>. Each date has its
          own food log.
        </p>

        <div className="calorie-summary">
          <div>
            <span>Calories consumed</span>
            <strong>{Math.round(savedTotals.calories)} kcal</strong>
          </div>

          <div>
            <span>Estimated daily target</span>
            <strong>{calorieTarget} kcal</strong>
          </div>

          <div>
            <span>
              {remainingCalories >= 0 ? "Remaining" : "Over target"}
            </span>
            <strong>
              {Math.abs(remainingCalories)} kcal
            </strong>
          </div>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Daily calorie progress"
        >
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p>{progress}% of your estimated daily calorie target</p>

        <div className="nutrition-summary">
          <div>
            <span>Protein</span>
            <strong>{formatNumber(savedTotals.protein)} g</strong>
          </div>

          <div>
            <span>Carbs</span>
            <strong>{formatNumber(savedTotals.carbs)} g</strong>
          </div>

          <div>
            <span>Fat</span>
            <strong>{formatNumber(savedTotals.fat)} g</strong>
          </div>
        </div>

        <p className="nutrition-note">
          Nutrition figures are approximate estimates per listed serving.
          Actual values depend on ingredients, portion size, brand, and cooking
          method. Calorie targets are estimates, not medical advice.
        </p>
      </section>

      <section className="meal-planner-section">
        <h2>Plan Your Meals</h2>

        <div className="meal-tabs">
          {MEALS.map((meal) => {
            const isConfirmed = confirmedMeals.includes(meal);

            return (
              <button
                key={meal}
                type="button"
                className={
                  activeMeal === meal ? "meal-tab active" : "meal-tab"
                }
                onClick={() => {
                  setActiveMeal(meal);
                  setSearch("");
                }}
              >
                {meal}
                {isConfirmed ? " ✓" : ""}
              </button>
            );
          })}
        </div>

        <div className="meal-heading">
          <h3>{activeMeal}</h3>
          <p>
            Add foods to the pending list. Confirm the meal to add them to
            the selected day's log.
          </p>
        </div>

        <label className="food-search">
          Search foods
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by food name..."
          />
        </label>

        <div className="food-grid">
          {filteredFoods.map((food) => {
            const pendingId = makeFoodId(
              profile.diet,
              activeMeal,
              food.name
            );

            const pendingMatch = pendingItems.find(
              (item) => item.id === pendingId
            );

            const image = getFoodImage(food.name);

            return (
              <article className="food-card" key={pendingId}>
                <div className="food-photo-wrap">
                  {image ? (
                    <img
                      className="food-photo"
                      src={image}
                      alt={food.name}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                        const fallback =
                          event.currentTarget.nextElementSibling;

                        if (fallback) {
                          fallback.style.display = "grid";
                        }
                      }}
                    />
                  ) : null}

                  <div
                    className="food-photo-fallback"
                    style={{ display: image ? "none" : "grid" }}
                    aria-hidden="true"
                  >
                    {FOOD_EMOJI[food.name] || "🍽️"}
                  </div>
                </div>

                <div className="food-card-info">
                  <h4>{food.name}</h4>

                  <p className="food-serving">
                    Serving: {food.serving}
                  </p>

                  <p>{food.calories} kcal per serving</p>

                  <small>
                    Protein {food.protein} g · Carbs {food.carbs} g · Fat{" "}
                    {food.fat} g
                  </small>
                </div>

                <button
                  type="button"
                  className="add-food-button"
                  onClick={() => addFood(food)}
                >
                  {pendingMatch
                    ? `Add More (${pendingMatch.quantity})`
                    : "Add"}
                </button>
              </article>
            );
          })}

          {filteredFoods.length === 0 && (
            <p className="empty-message">
              No foods found for this search.
            </p>
          )}
        </div>

        <div className="pending-section">
          <h3>Pending {activeMeal} Foods</h3>

          <p>
            Pending foods are not counted in the confirmed daily totals.
          </p>

          {pendingItems.length === 0 ? (
            <p className="empty-message">
              No pending foods yet. Add foods above.
            </p>
          ) : (
            <div className="pending-list">
              {pendingItems.map((item) => (
                <div className="pending-item" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.serving || "1 serving"}</p>
                    <p>
                      {Math.round(item.calories * item.quantity)} kcal ·{" "}
                      {item.quantity} serving(s)
                    </p>
                  </div>

                  <div className="quantity-controls">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name}`}
                      onClick={() => changePendingQuantity(item.id, -1)}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      aria-label={`Increase ${item.name}`}
                      onClick={() => changePendingQuantity(item.id, 1)}
                    >
                      +
                    </button>

                    <button
                      type="button"
                      className="remove-food-button"
                      onClick={() => removePendingFood(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pending-total">
            <strong>Pending calories</strong>
            <strong>{Math.round(pendingTotals.calories)} kcal</strong>
          </div>

          <button
            type="button"
            className="confirm-meal-button"
            onClick={confirmMeal}
            disabled={pendingItems.length === 0}
          >
            Confirm {activeMeal}
            {MEALS.indexOf(activeMeal) < MEALS.length - 1
              ? " & Continue"
              : ""}
          </button>
        </div>
      </section>

      <section className="food-log-section">
        <h2>Food Log — {selectedDate}</h2>

        {MEALS.map((meal) => {
          const items = currentDayLog[meal] || [];
          const totals = getFoodTotals(items);

          return (
            <div className="logged-meal" key={meal}>
              <div className="logged-meal-heading">
                <h3>{meal}</h3>
                <span>{Math.round(totals.calories)} kcal</span>
              </div>

              {items.length === 0 ? (
                <p className="empty-message">
                  No confirmed foods for this meal.
                </p>
              ) : (
                <div className="logged-food-list">
                  {items.map((item) => (
                    <div className="logged-food-item" key={item.id}>
                      <div>
                        <strong>{item.name}</strong>
                        <p>
                          Serving: {item.serving || "1 serving"}
                        </p>
                        <p>
                          Quantity: {item.quantity} ·{" "}
                          {Math.round(item.calories * item.quantity)} kcal
                        </p>
                      </div>

                      <button
                        type="button"
                        className="remove-food-button"
                        onClick={() => removeSavedFood(meal, item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        <div className="food-log-total">
          <strong>Total consumed</strong>
          <strong>{Math.round(savedTotals.calories)} kcal</strong>
        </div>
      </section>

      <footer className="nutrition-disclaimer">
        <h3>Nutrition and privacy notice</h3>
        <p>
          This planner provides general wellness estimates, not medical
          diagnosis or treatment. Food values are approximate and may not
          reflect your exact recipe or portion. Consult a qualified
          healthcare professional for individual dietary needs.
        </p>
        <p>
          Your profile and logs are stored in this browser using local
          storage. They are not synced to an account or database, and may be
          lost if browser data is cleared. Do not treat this version as a
          secure multi-user health-record system.
        </p>
      </footer>
    </main>
  );
}
