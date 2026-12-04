import "./WorkoutRescheduler.css";
import { useEffect, useState } from "react";
import "./App.css";
import SmartExerciseReplacement from "./SmartExerciseReplacement";
import CookWithIngredients from "./CookWithIngredients";
import WeeklyWellnessPage from "./WeeklyWellnessPage";
import BudgetMealPlanner from "./BudgetMealPlanner";
import MoodWorkout from "./MoodWorkout";
import WorkoutPlanner from "./WorkoutPlanner";
import NutritionPlanner from "./NutritionPlanner";
import FoodScanner from "./FoodScanner";
import Login from "./Login";
import Signup from "./Signup";
import AIChat from "./AIChat";


import FeatureHub from "./FeatureHub";
import {
  loginUser,
  logoutUser,
  getCurrentUser,
  getFitnessProfile,
  saveFitnessProfile,
  getWorkoutHistory,
  rescheduleWorkout,
} from "./api";

const menuItems = [
  ["⌂", "Home"],
  ["✦", "AI Workout"],
  ["🥗", "AI Food Scanner"],
  ["▣", "Workout History"],
  ["♙", "Profile"],
  ["⚡", "Adaptive Workout"],
  ["📊", "Weekly Wellness"],
  ["💰", "Budget Meal Planner"],
  ["🍳", "Cook With Ingredients"],
  ["🔄", "Smart Exercise Replacement"],
  ["📅", "Workout Rescheduler"],
  ["🏆", "Consistency Score"],
  ["⚖️", "Portion Correction"],
  ["💧", "Hydration Tracker"],
  ["💡", "AI Explanations"],
  ["🎯", "Goal Gap Predictor"],
  ["🌐", "Multilingual Coach"],
  ["♻️", "Leftover Food Planner"],
  ["🔒", "Privacy & Local AI"],
];

const featureDescriptions = {
  "Adaptive Workout":
    "Adjust a workout to your energy, sleep, soreness, and available time.",
  "Weekly Wellness":
    "Review your weekly activity, sleep, hydration, and mood.",
  "Budget Meal Planner":
    "Explore meal ideas that suit your budget and food preference.",
  "Cook With Ingredients":
    "Get simple ideas using ingredients you already have.",
  "Smart Exercise Replacement":
    "Find exercise alternatives based on equipment, space, difficulty, and preferences.",
  "Workout Rescheduler":
    "Reschedule missed workouts and adapt your weekly plan to the time you have available.",
  "Consistency Score":
    "Estimate consistency from your recent wellness habits.",
  "Portion Correction":
    "Get general guidance about a food portion and your goal.",
  "Hydration Tracker":
    "Log water consumed and view the amount in millilitres.",
  "AI Explanations":
    "Understand general reasons behind a fitness recommendation.",
  "Goal Gap Predictor":
    "Compare your current progress with a target.",
  "Multilingual Coach":
    "Read a basic wellness tip in your preferred language.",
  "Leftover Food Planner":
    "Explore meal ideas for suitable leftover ingredients.",
  "Privacy & Local AI":
    "Learn what to check when managing wellness data and local AI.",
};

const featureFields = {
  "Adaptive Workout": [
    { name: "energy", label: "Energy level", options: ["Low", "Medium", "High"] },
    { name: "sleep", label: "Hours of sleep", type: "number", defaultValue: "7" },
    { name: "soreness", label: "Muscle soreness", options: ["None", "Mild", "High"] },
    { name: "minutes", label: "Available time", options: ["10", "15", "30", "45"] },
  ],

  "Weekly Wellness": [
    { name: "workouts", label: "Workouts completed this week", type: "number", defaultValue: "3" },
    { name: "sleep", label: "Average sleep hours per night", type: "number", defaultValue: "7" },
    { name: "water", label: "Glasses of water per day", type: "number", defaultValue: "6" },
    { name: "mood", label: "Overall mood", options: ["Low", "Okay", "Good"] },
  ],

  "Budget Meal Planner": [
    { name: "budget", label: "Daily food budget (₹)", type: "number", defaultValue: "150" },
    { name: "diet", label: "Food preference", options: ["Vegetarian", "Vegan", "Eggetarian", "Non-vegetarian"] },
    { name: "meal", label: "Meal", options: ["Breakfast", "Lunch", "Dinner"] },
  ],

  "Cook With Ingredients": [
    { name: "ingredients", label: "Ingredients you have", placeholder: "e.g. rice, tomato, onion" },
    { name: "diet", label: "Food preference", options: ["Any", "Vegetarian", "Vegan", "Eggetarian"] },
  ],

  "Smart Exercise Replacement": [
    { name: "exercise", label: "Exercise to replace", placeholder: "e.g. push-ups" },
    { name: "reason", label: "Reason", options: ["No equipment", "Too difficult", "Discomfort", "Need variety"] },
    { name: "equipment", label: "Available equipment", placeholder: "e.g. none, dumbbells, bands" },
  ],

  "Workout Rescheduler": [
    { name: "missed", label: "Missed workout or session", placeholder: "e.g. Monday leg workout" },
    {
      name: "reason",
      label: "Schedule change",
      options: ["Missed a workout", "Less time today", "Busy for the rest of the week"],
    },
    { name: "days", label: "Available workout days this week", type: "number", defaultValue: "3" },
    { name: "minutes", label: "Time available per session", options: ["10", "15", "20", "30", "45", "60"] },
  ],

  "Consistency Score": [
    { name: "planned", label: "Workouts planned this week", type: "number", defaultValue: "4" },
    { name: "completed", label: "Workouts completed", type: "number", defaultValue: "3" },
    { name: "waterDays", label: "Days you met your water goal", type: "number", defaultValue: "4" },
    { name: "sleepDays", label: "Days you slept well", type: "number", defaultValue: "5" },
  ],

  "Portion Correction": [
    { name: "food", label: "Food", placeholder: "e.g. cooked rice" },
    { name: "portion", label: "Estimated portion", options: ["Small", "Medium", "Large"] },
    { name: "goal", label: "Goal", options: ["General fitness", "Weight management", "Muscle gain"] },
  ],

  "Hydration Tracker": [
    { name: "weight", label: "Weight in kg (optional)", type: "number", defaultValue: "60" },
    { name: "glasses", label: "Glasses consumed today", type: "number", defaultValue: "3" },
    { name: "glassSize", label: "Glass size (mL)", options: ["200", "250", "300", "500"] },
  ],

  "AI Explanations": [
    { name: "recommendation", label: "Recommendation to explain", placeholder: "e.g. strength training three times a week" },
    { name: "goal", label: "Your goal", options: ["General fitness", "Weight loss", "Muscle gain", "Endurance", "Flexibility"] },
  ],

  "Goal Gap Predictor": [
    { name: "goal", label: "Goal", placeholder: "e.g. complete 4 workouts per week" },
    { name: "target", label: "Target number", type: "number", defaultValue: "4" },
    { name: "current", label: "Current progress", type: "number", defaultValue: "2" },
    { name: "unit", label: "Measurement", options: ["workouts", "days", "minutes", "glasses of water"] },
  ],

  "Multilingual Coach": [
    { name: "language", label: "Preferred language", options: ["English", "Hindi", "Kannada", "Tamil", "Telugu"] },
    { name: "topic", label: "Topic", options: ["Exercise", "Nutrition", "Hydration", "Sleep", "Motivation"] },
  ],

  "Leftover Food Planner": [
    { name: "leftovers", label: "Leftover ingredients", placeholder: "e.g. cooked rice, vegetables, dal" },
    { name: "diet", label: "Food preference", options: ["Any", "Vegetarian", "Vegan", "Eggetarian"] },
  ],

  "Privacy & Local AI": [
    { name: "topic", label: "Privacy topic", options: ["Local AI processing", "Saved profile data", "Uploaded food photos", "Account security"] },
  ],
};

const isFeaturePage = (page) =>
  Object.prototype.hasOwnProperty.call(featureDescriptions, page);

function FeaturePage({ page, onBack }) {
  const fields = featureFields[page] || [];

  const [values, setValues] = useState(() =>
    Object.fromEntries(
      fields.map((field) => [
        field.name,
        field.defaultValue ?? field.options?.[0] ?? "",
      ])
    )
  );

  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
  };

  async function generateResult(event) {
    event.preventDefault();
    setError("");
    setResult("");

    const num = (name) => Math.max(0, Number(values[name] || 0));
    let message = "";

    if (page === "Workout Rescheduler") {
      const missed = String(values.missed || "").trim();
      const reason = values.reason || "Missed a workout";
      const days = Number(values.days);
      const minutes = Number(values.minutes);

      if (!missed) {
        setError("Please enter the workout you missed.");
        return;
      }

      if (!Number.isInteger(days) || days < 1 || days > 7) {
        setError("Available workout days must be between 1 and 7.");
        return;
      }

      if (![10, 15, 20, 30, 45, 60].includes(minutes)) {
        setError("Please select a valid session length.");
        return;
      }

      setLoading(true);

      try {
        const data = await rescheduleWorkout({
          missed,
          reason,
          days,
          minutes,
        });

        if (!data || typeof data.rescheduled_plan !== "string") {
          throw new Error("The server returned an invalid workout plan.");
        }

        setResult(data.rescheduled_plan);
      } catch (err) {
        setError(
          err.message ||
            "Could not reschedule your workout. Check that the backend and Ollama are running."
        );
      } finally {
        setLoading(false);
      }

      return;
    }

    switch (page) {
      case "Adaptive Workout": {
        const minutes = num("minutes") || 15;

        if (values.energy === "Low" || num("sleep") < 6 || values.soreness === "High") {
          message = `Try a gentle ${Math.min(minutes, 15)}-minute session: easy walking, comfortable mobility, and rest as needed. Avoid training through pain or feeling unwell.`;
        } else if (values.energy === "High" && num("sleep") >= 7 && values.soreness === "None") {
          message = `Try a ${minutes}-minute session suited to your current fitness level. Warm up, use good form, take breaks, and cool down.`;
        } else {
          message = `Try a ${minutes}-minute moderate session with a warm-up, comfortable exercises, and rest breaks. Adjust to how you feel.`;
        }
        break;
      }

      case "Weekly Wellness":
        message = `Weekly check-in
• Workouts: ${num("workouts")}
• Average sleep: ${num("sleep")} hours/night
• Water: ${num("water")} glasses/day
• Mood: ${values.mood}

Choose one small improvement for next week, such as a regular bedtime or a scheduled walk.`;
        break;

      case "Budget Meal Planner":
        message = `Daily budget entered: ₹${num("budget")}
Meal: ${values.meal}
Preference: ${values.diet}

Ideas to consider:
• Breakfast: poha, oats, or eggs if they suit your diet.
• Lunch/dinner: dal with rice or roti and seasonal vegetables.
• Vegan option: beans, lentils, grains, and vegetables.

These are general ideas, not live-priced recipes. Check local prices and adapt portions to your needs.`;
        break;

      case "Cook With Ingredients":
        if (!String(values.ingredients || "").trim()) {
          setError("Enter at least one ingredient to get meal ideas.");
          return;
        }
        message = `Ingredients: ${values.ingredients}
Preference: ${values.diet}

Ideas:
• Combine compatible ingredients into a one-pot meal.
• Make a stir-fry or filling for rice/roti if suitable.
• Add available herbs and spices for flavour.

This is a starting point, not a verified recipe. Check freshness and cook ingredients safely.`;
        break;

      case "Smart Exercise Replacement":
        if (!String(values.exercise || "").trim()) {
          setError("Enter the exercise you want to replace.");
          return;
        }
        message = `Exercise: ${values.exercise}
Reason: ${values.reason}
Equipment: ${values.equipment || "Not specified"}

Alternatives to consider:
• No equipment: choose a comfortable body-weight variation.
• Too difficult: reduce difficulty or range of motion.
• Discomfort: stop the painful movement and choose a pain-free alternative.
• Need variety: choose another movement for the same general muscle group.

Stop if you feel pain. Seek a qualified professional for injury-related advice.`;
        break;

      case "Consistency Score": {
        const planned = num("planned");
        const workoutScore = planned > 0
          ? Math.min(100, Math.round((num("completed") / planned) * 100))
          : 0;
        const waterScore = Math.min(100, Math.round((num("waterDays") / 7) * 100));
        const sleepScore = Math.min(100, Math.round((num("sleepDays") / 7) * 100));
        const score = Math.round((workoutScore + waterScore + sleepScore) / 3);

        message = `Demo consistency score: ${score}/100
• Workout completion: ${workoutScore}%
• Water-goal days: ${waterScore}%
• Good-sleep days: ${sleepScore}%

This is a simple estimate based on your entries, not a validated medical or fitness score.`;
        break;
      }

      case "Portion Correction":
        message = `Food: ${values.food || "Not specified"}
Portion: ${values.portion}
Goal: ${values.goal}

General guidance: aim for variety, including vegetables or fruit, a protein source, and a suitable staple where appropriate. A large portion is not automatically wrong; needs vary by hunger, activity, health, and food type. This demo cannot calculate accurate calories from a food name alone.`;
        break;

      case "Hydration Tracker": {
        const ml = num("glasses") * num("glassSize");
        message = `Water logged: ${ml.toLocaleString()} mL (${(ml / 1000).toFixed(2)} L), based on your entries.

Sip regularly and consider heat, activity, and any clinician's advice. Hydration needs vary; this demo does not diagnose dehydration or set a medical fluid target.`;
        break;
      }

      case "AI Explanations":
        message = `Recommendation: ${values.recommendation || "Not specified"}
Goal: ${values.goal}

General explanation: plans often aim to support a goal through consistency, gradual progression, recovery, and suitable nutrition. The best approach depends on your experience, health, preferences, and available time. This demo is not analysing a live AI-generated plan.`;
        break;

      case "Goal Gap Predictor": {
        const target = num("target");
        const current = num("current");
        const progress = target > 0
          ? Math.min(100, Math.round((current / target) * 100))
          : 0;

        message = `Goal: ${values.goal || "Your goal"}
Progress: ${current} of ${target} ${values.unit}
Completion: ${progress}%
Remaining: ${Math.max(0, target - current)} ${values.unit}

This is a calculation from your entries, not a prediction of future results.`;
        break;
      }

      case "Multilingual Coach": {
        const tips = {
          English: "Start with manageable activity, eat balanced meals, drink water regularly, and get enough rest.",
          Hindi: "छोटी और नियमित गतिविधि से शुरुआत करें, संतुलित भोजन करें, पानी पिएँ और पर्याप्त आराम करें।",
          Kannada: "ಸರಳ ಚಟುವಟಿಕೆಯಿಂದ ಪ್ರಾರಂಭಿಸಿ, ಸಮತೋಲಿತ ಆಹಾರ ಸೇವಿಸಿ, ನೀರು ಕುಡಿಯಿರಿ ಮತ್ತು ಸಾಕಷ್ಟು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ.",
          Tamil: "எளிய உடற்பயிற்சியுடன் தொடங்குங்கள், சமச்சீர் உணவு உண்ணுங்கள், தண்ணீர் குடியுங்கள், போதுமான ஓய்வு எடுங்கள்.",
          Telugu: "సులభమైన వ్యాయామంతో ప్రారంభించండి, సమతుల్య ఆహారం తీసుకోండి, నీరు తాగండి, తగినంత విశ్రాంతి తీసుకోండి.",
        };

        message = `Topic: ${values.topic}
Language: ${values.language}

${tips[values.language] || tips.English}

This is a built-in demo phrase, not a live AI translation or personalised medical advice.`;
        break;
      }

      case "Leftover Food Planner":
        if (!String(values.leftovers || "").trim()) {
          setError("Enter the leftover ingredients you have.");
          return;
        }
        message = `Leftovers: ${values.leftovers}
Preference: ${values.diet}

Ideas:
• Combine compatible leftovers with rice or roti.
• Make a soup, wrap, bowl, or stir-fry if the ingredients suit it.
• Add fresh vegetables or herbs if available.

Refrigerate perishable leftovers promptly, reheat suitable cooked food thoroughly, and discard food stored unsafely.`;
        break;

      case "Privacy & Local AI": {
        const details = {
          "Local AI processing": "A model running locally may process supported inputs on your computer. Check your actual app configuration and network requests before assuming every step stays local.",
          "Saved profile data": "Review what the app stores in its database and browser storage. Sign out on shared devices and avoid entering unnecessary sensitive information.",
          "Uploaded food photos": "Check whether photos are sent to the backend, saved on disk, or forwarded to an external service. Use supported app controls to remove stored images.",
          "Account security": "Use a unique password, sign out on shared devices, and never share access tokens. Backend routes should verify the signed-in user's identity.",
        };

        message = `${values.topic}

${details[values.topic]}

This page is informational. It does not change privacy settings or delete data automatically.`;
        break;
      }

      default:
        message = "No result is available for this feature yet.";
    }

    setResult(message);
  }

  return (
    <div
  className={`fitness-app ${
    document.documentElement.dataset.theme === "light"
      ? "theme-light"
      : "theme-dark"
  } ${page === "Workout Rescheduler" ? "workout-rescheduler-page" : ""}`}
><main
  className="dashboard-main feature-page-main"
  style={{
    display: "block",
    width: "100%",
    maxWidth: "none",
    minWidth: 0,
    margin: 0,
    padding: 24,
    boxSizing: "border-box",
  }}
>
        <button type="button" className="subtle-button" onClick={onBack}>
          ← Back to Dashboard
        </button>

        <section
  className="feature-page-panel dashboard-panel"
  style={{
    display: "block",
    width: "100%",
    maxWidth: "none",
    minWidth: 0,
    marginTop: 24,
    padding: 28,
    boxSizing: "border-box",
  }}
>
          <h1>{page}</h1>
          <p>{featureDescriptions[page]}</p>

         <form
  onSubmit={generateResult}
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 20,
    width: "100%",
    maxWidth: "none",
    minWidth: 0,
    marginTop: 24,
    boxSizing: "border-box",
  }}
>
            {fields.map((field) => (
              <label key={field.name} style={{ display: "grid", gap: 7 }}>
                {field.label}

                {field.options ? (
                  <select
                    value={values[field.name] ?? ""}
                    onChange={(event) => updateField(field.name, event.target.value)}
                  >
                    {field.options.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type || "text"}
                    min={field.type === "number" ? 0 : undefined}
                    max={
                      field.name === "sleep" ? 24
                        : field.name === "days" ? 7
                        : undefined
                    }
                    value={values[field.name] ?? ""}
                    placeholder={field.placeholder || ""}
                    onChange={(event) => updateField(field.name, event.target.value)}
                  />
                )}
              </label>
            ))}

            <button type="submit" className="subtle-button" disabled={loading}>
              {loading
                ? "Rescheduling with AI..."
                : page === "Workout Rescheduler"
                  ? "Reschedule My Workouts"
                  : "Generate Result"}
            </button>
          </form>

          {error && (
            <p role="alert" style={{ color: "#f87171", marginTop: 20 }}>
              {error}
            </p>
          )}

          {result && (
            <section
              className="dashboard-panel"
              aria-live="polite"
              style={{
                marginTop: 24,
                padding: 20,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                lineHeight: 1.7,
              }}
            >
              <h2>Your Result</h2>
              <p style={{ whiteSpace: "pre-wrap" }}>{result}</p>
            </section>
          )}
        </section>
      </main>
    </div>
  );
}

function App() {
const [activeMenu, setActiveMenu] = useState("Home");
const [currentPage, setCurrentPage] = useState("dashboard");
const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
const [bmiResult, setBmiResult] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("fitness_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [authPage, setAuthPage] = useState("login");
  const [authChecking, setAuthChecking] = useState(() => Boolean(localStorage.getItem("fitness_access_token")));

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("fitness_access_token");
    if (!token) {
      setAuthChecking(false);
      return () => { active = false; };
    }
    getCurrentUser()
      .then((user) => { if (active) setCurrentUser(user); })
      .catch(() => {
        logoutUser();
        if (active) setCurrentUser(null);
      })
      .finally(() => { if (active) setAuthChecking(false); });
    return () => { active = false; };
  }, []);

  const [dark, setDark] = useState(true);
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("Monthly");
  const [water, setWater] = useState(3);
  const [completedFoods, setCompletedFoods] = useState([1]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);

  const [profilePhoto, setProfilePhoto] = useState(
    localStorage.getItem("fitness_profile_photo") || ""
  );

  const [workoutHistory, setWorkoutHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyMessage, setHistoryMessage] = useState("");

  const [profile, setProfile] = useState({
    age: "",
    height_cm: "",
    weight_kg: "",
    goal: "general_fitness",
    experience: "beginner",
    activity_level: "moderately_active",
    equipment: "",
    dietary_preference: "none",
    medical_notes: "",
  });

  const [profileMessage, setProfileMessage] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  const goHome = () => {
    setCurrentPage("dashboard");
    setActiveMenu("Home");
  };
function calculateBMI() {
  const height = Number(profile.height_cm);
  const weight = Number(profile.weight_kg);

  if (!height || !weight || height < 50 || height > 250 || weight < 20 || weight > 500) {
    setBmiResult({ error: "Please enter a valid height and weight." });
    return;
  }

  const bmi = weight / ((height / 100) ** 2);

  let category = "";
  if (bmi < 18.5) category = "Underweight range";
  else if (bmi < 25) category = "Healthy weight range";
  else if (bmi < 30) category = "Overweight range";
  else category = "Obesity range";

  setBmiResult({ value: bmi.toFixed(1), category });
}
  async function loadProfile() {
    setProfileLoading(true);
    setProfileMessage("");

    try {
      const data = await getFitnessProfile();
      setProfile({
        age: data.age ?? "",
        height_cm: data.height_cm ?? "",
        weight_kg: data.weight_kg ?? "",
        goal: data.goal ?? "general_fitness",
        experience: data.experience ?? "beginner",
        activity_level: data.activity_level ?? "moderately_active",
        equipment: data.equipment ?? "",
        dietary_preference: data.dietary_preference ?? "none",
        medical_notes: data.medical_notes ?? "",
      });
    } catch (error) {
      setProfileMessage(error.message || "Could not load profile.");
    } finally {
      setProfileLoading(false);
    }
  }

  async function loadWorkoutHistory() {
    setHistoryLoading(true);
    setHistoryMessage("");

    try {
      const data = await getWorkoutHistory();
      setWorkoutHistory(
        Array.isArray(data)
          ? data
          : Array.isArray(data.history)
            ? data.history
            : Array.isArray(data.workouts)
              ? data.workouts
              : []
      );
    } catch (error) {
      setHistoryMessage(error.message || "Could not load workout history.");
    } finally {
      setHistoryLoading(false);
    }
  }

  function navigate(label) {
    setActiveMenu(label);

    if (label === "Home") return goHome();

    if (label === "Profile") {
      setCurrentPage("profile");
      loadProfile();
      return;
    }

    if (label === "AI Workout") {
      setCurrentPage("ai-workout");
      return;
    }

    if (label === "AI Food Scanner") {
      setCurrentPage("food-scanner");
      return;
    }

    if (label === "Workout History") {
      setCurrentPage("workout-history");
      loadWorkoutHistory();
      return;
    }

    const newFeatureNames = {
  "Workout Rescheduler": "Busy-Day Workout Rescheduler",
  "Consistency Score": "Wellness Consistency Score",
  "Portion Correction": "Portion Correction & Confidence",
  "Hydration Tracker": "Context-Aware Hydration",
  "AI Explanations": "Explainable AI Recommendations",
  "Goal Gap Predictor": "Goal Gap Predictor",
  "Multilingual Coach": "Multilingual Wellness Coach",
  "Leftover Food Planner": "Leftover Food & Waste Reducer",
  "Privacy & Local AI": "Privacy-First Local AI",
};

if (newFeatureNames[label]) {
  setCurrentPage(newFeatureNames[label]);
  return;
}

if (isFeaturePage(label)) {
  setCurrentPage(label);
  return;
}

    setCurrentPage("dashboard");
  }

  if (authChecking) {
    return <div className="auth-loading-screen"><div className="auth-loading-mark">✦</div><p>Securely opening your wellness space…</p></div>;
  }

  if (!currentUser) {
    if (authPage === "signup") {
      return (
        <Signup
          onSignupSuccess={async (email, password) => {
            try {
              const data = await loginUser(email, password);
              setCurrentUser(data.user);
            } catch {
              alert("Account created, but automatic login failed. Please log in.");
              setAuthPage("login");
            }
          }}
          onShowLogin={() => setAuthPage("login")}
        />
      );
    }

    return <Login onLoginSuccess={setCurrentUser} onShowSignup={() => setAuthPage("signup")} />;
  }

  const backButton = (
    <button type="button" className="subtle-button" onClick={goHome}>
      ← Back to Dashboard
    </button>
  );

  if (currentPage === "ai-workout" || currentPage === "ai-chat") {
    return (
      <div className={`fitness-app ${dark ? "theme-dark" : "theme-light"}`} style={{ display: "block", minHeight: "100vh" }}>
        <main className="dashboard-main" style={{ display: "flex", flexDirection: "column", minHeight: "100vh", padding: 24, boxSizing: "border-box" }}>
          {backButton}
          <div style={{ display: "flex", flex: 1, width: "100%", minHeight: 0, marginTop: 20 }}>
            <AIChat />
          </div>
        </main>
      </div>
    );
  }

  if (currentPage === "food-scanner") {
    return (
      <div className={`fitness-app ${dark ? "theme-dark" : "theme-light"}`} style={{ width: "100%", maxWidth: "none", minWidth: 0, boxSizing: "border-box" }}>
        <main className="dashboard-main" style={{ display: "block", width: "100%", maxWidth: "none", minWidth: 0, padding: 24, boxSizing: "border-box" }}>
          {backButton}
          <div style={{ display: "block", width: "100%", maxWidth: "none", minWidth: 0, marginTop: 20, boxSizing: "border-box" }}>
            <FoodScanner />
          </div>
        </main>
      </div>
    );
  }

  if (currentPage === "Weekly Wellness") return <WeeklyWellnessPage onBack={goHome} />;
  if (currentPage === "Budget Meal Planner") return <BudgetMealPlanner onBack={goHome} />;
  if (currentPage === "Cook With Ingredients") return <CookWithIngredients onBack={goHome} />;

  if (currentPage === "Adaptive Workout") {
    return (
      <div className={`fitness-app mw-standalone ${dark ? "theme-dark" : "theme-light"}`}>
        <main style={{ display: "block", width: "100%", maxWidth: "none", minWidth: 0, padding: 0, margin: 0, boxSizing: "border-box", flex: "1 1 100%" }}>
          <MoodWorkout onBack={goHome} dark={dark} onToggleTheme={() => setDark((previous) => !previous)} />
        </main>
      </div>
    );
  }

  if (currentPage === "Smart Exercise Replacement") return <SmartExerciseReplacement onBack={goHome} />;
  const newFeatureNames = [
  "Busy-Day Workout Rescheduler",
  "Wellness Consistency Score",
  "Portion Correction & Confidence",
  "Context-Aware Hydration",
  "Explainable AI Recommendations",
  "Goal Gap Predictor",
  "Multilingual Wellness Coach",
  "Leftover Food & Waste Reducer",
  "Privacy-First Local AI",
];

if (newFeatureNames.includes(currentPage)) {
 return (
  <div
    className={`fitness-app ${dark ? "theme-dark" : "theme-light"}`}
    style={{
      width: "100%",
      maxWidth: "none",
      minWidth: 0,
      margin: 0,
    }}
  >
    <main
      className="dashboard-main feature-hub-main"
      style={{
        display: "block",
        width: "100%",
        maxWidth: "none",
        minWidth: 0,
        margin: 0,
        padding: "24px",
        boxSizing: "border-box",
      }}
    >
      <button type="button" className="subtle-button" onClick={goHome}>
        ← Back to Dashboard
      </button>

      <FeatureHub featureName={currentPage} />
    </main>
  </div>
);
}
  if (isFeaturePage(currentPage)) {
    return <FeaturePage key={currentPage} page={currentPage} onBack={goHome} />;
  }

  if (currentPage === "workout-history") {
    return (
      <div className={`fitness-app ${dark ? "theme-dark" : "theme-light"}`} style={{ display: "block", minHeight: "100vh", padding: 32, boxSizing: "border-box" }}>
        {backButton}
        <h1 style={{ marginTop: 24 }}>Workout History</h1>
        <p className="muted">Track your previous workouts and fitness progress.</p>

        {historyLoading && <p>Loading your workouts...</p>}
        {historyMessage && <p role="alert" style={{ color: "#f87171" }}>{historyMessage}</p>}

        {!historyLoading && !historyMessage && workoutHistory.length === 0 && (
          <section className="dashboard-panel" style={{ padding: 24, marginTop: 20 }}>
            <h3>No workouts yet</h3>
            <p>Generate your first workout to see it here.</p>
          </section>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18, marginTop: 20 }}>
          {workoutHistory.map((workout, index) => (
            <section className="dashboard-panel" key={workout.id ?? index} style={{ padding: 22, overflowWrap: "anywhere" }}>
              <h3>Workout {index + 1}</h3>
              <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
                {workout.plan_text ?? workout.workout_plan ?? workout.plan ?? workout.details ?? JSON.stringify(workout, null, 2)}
              </p>
              {workout.created_at && <p className="muted">Created: {String(workout.created_at)}</p>}
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (currentPage === "profile") {
    return (
      <div className={`fitness-app ${dark ? "theme-dark" : "theme-light"}`} style={{ display: "block", minHeight: "100vh" }}>
        <main className="dashboard-main profile-page-main" style={{ display: "block", width: "100%", padding: 32, boxSizing: "border-box" }}>
          {backButton}
          <section className="dashboard-panel profile-page-panel" style={{ marginTop: 24, padding: 32, width: "100%", boxSizing: "border-box" }}>
            <h1>My Fitness Profile</h1>
            <p className="muted">Update your personal fitness details.</p>

            <form
              onSubmit={async (event) => {
                event.preventDefault();
                setProfileLoading(true);
                setProfileMessage("");

                try {
                  await saveFitnessProfile({
                    ...profile,
                    age: profile.age === "" ? null : Number(profile.age),
                    height_cm: profile.height_cm === "" ? null : Number(profile.height_cm),
                    weight_kg: profile.weight_kg === "" ? null : Number(profile.weight_kg),
                  });
                  setProfileMessage("Profile saved successfully.");
                } catch (error) {
                  setProfileMessage(error.message || "Could not save profile.");
                } finally {
                  setProfileLoading(false);
                }
              }}
              style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 18 }}
            >
              <label>Age<input type="number" min="13" max="120" value={profile.age} onChange={(event) => setProfile({ ...profile, age: event.target.value })} /></label>
              <label>Height (cm)<input type="number" min="50" max="250" value={profile.height_cm} onChange={(event) => setProfile({ ...profile, height_cm: event.target.value })} /></label>
              <label>Weight (kg)<input type="number" min="20" max="500" step="0.1" value={profile.weight_kg} onChange={(event) => setProfile({ ...profile, weight_kg: event.target.value })} /></label>
              <div style={{ gridColumn: "1 / -1" }}>
  <h3>Body Mass Index (BMI)</h3>
  <p>Calculate your BMI using your height and weight above.</p>

  <button type="button" onClick={calculateBMI}>
    Calculate BMI
  </button>

  {bmiResult && (
    <div role="status">
      {bmiResult.error ? (
        <p>{bmiResult.error}</p>
      ) : (
        <>
          <h3>Your BMI: {bmiResult.value}</h3>
          <p>{bmiResult.category}</p>
          <small>BMI is a screening measure, not a medical diagnosis.</small>
        </>
      )}
    </div>
  )}
</div>
              <label>Fitness goal
                <select value={profile.goal} onChange={(event) => setProfile({ ...profile, goal: event.target.value })}>
                  <option value="weight_loss">Weight loss</option>
                  <option value="muscle_gain">Muscle gain</option>
                  <option value="general_fitness">General fitness</option>
                  <option value="endurance">Improve endurance</option>
                  <option value="flexibility">Flexibility</option>
                </select>
              </label>

              <label>Experience level
                <select value={profile.experience} onChange={(event) => setProfile({ ...profile, experience: event.target.value })}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </label>

              <label>Activity level
                <select value={profile.activity_level} onChange={(event) => setProfile({ ...profile, activity_level: event.target.value })}>
                  <option value="sedentary">Sedentary (little exercise)</option>
                  <option value="lightly_active">Lightly active</option>
                  <option value="moderately_active">Moderately active</option>
                  <option value="very_active">Very active</option>
                </select>
              </label>

              <label>Available equipment
                <input value={profile.equipment} onChange={(event) => setProfile({ ...profile, equipment: event.target.value })} placeholder="e.g. dumbbells, bands, or none" />
              </label>

              <label>Dietary preference
                <select value={profile.dietary_preference} onChange={(event) => setProfile({ ...profile, dietary_preference: event.target.value })}>
                  <option value="none">No preference</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="eggetarian">Eggetarian</option>
                  <option value="non_vegetarian">Non-vegetarian</option>
                </select>
              </label>

              <label style={{ gridColumn: "1 / -1" }}>Medical notes (optional)
                <textarea rows={3} value={profile.medical_notes} onChange={(event) => setProfile({ ...profile, medical_notes: event.target.value })} placeholder="Optional exercise limitations" />
              </label>

              <div style={{ gridColumn: "1 / -1" }}>
                <button type="submit" className="subtle-button" disabled={profileLoading}>
                  {profileLoading ? "Saving..." : "Save Profile"}
                </button>
                {profileMessage && <p role="status" aria-live="polite">{profileMessage}</p>}
              </div>
            </form>
          </section>
        </main>
      </div>
    );
  }

  const foods = [
    { title: "Veggies and Hummus", days: "7 days", meal: "only dinner time", emoji: "🥗" },
    { title: "A bowl of salad", days: "12 days", meal: "only lunch time", emoji: "🥙" },
    { title: "Green variety foods", days: "13 days", meal: "for breakfast", emoji: "🥦" },
    { title: "A bowl of berries", days: "9 days", meal: "for breakfast", emoji: "🍓" },
  ];

  const activities = [
    { title: "Fitness for beginners", date: "17 Feb, 2026 at 5:30 PM", person: "Toren Twin" },
    { title: "Beginner to advance gym", date: "17 Feb, 2026 at 4:30 PM", person: "Ardin Swen" },
    { title: "Ultimate body workout", date: "17 Feb, 2026 at 3:30 PM", person: "Adam Smith" },
  ];

  const visibleActivities = activities.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
<div
  className={`fitness-app ${dark ? "theme-dark" : "theme-light"} ${
    sidebarCollapsed ? "sidebar-collapsed" : "sidebar-expanded"
  }`}
>     
<aside className="icon-sidebar">
  <div className="sidebar-header">
    <button
      type="button"
      className="side-mark"
      onClick={goHome}
      aria-label="Go to dashboard"
      title="Dashboard"
    >
      ◈
    </button>

    {!sidebarCollapsed && (
      <span className="sidebar-brand">AI Wellness Coach</span>
    )}

    <button
      type="button"
      className="sidebar-toggle"
      onClick={() => setSidebarCollapsed((previous) => !previous)}
      aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
    >
      {sidebarCollapsed ? "›" : "‹"}
    </button>
  </div>

  <nav className="icon-nav" aria-label="Main navigation">
    {menuItems.map(([icon, label]) => (
      <button
        type="button"
        key={label}
        title={label}
        aria-label={label}
        aria-current={activeMenu === label ? "page" : undefined}
        className={`icon-nav-button ${
          activeMenu === label ? "selected" : ""
        }`}
        onClick={() => navigate(label)}
      >
        <span className="sidebar-icon" aria-hidden="true">
          {icon}
        </span>

        {!sidebarCollapsed && (
          <span className="sidebar-label">{label}</span>
        )}
      </button>
    ))}
  </nav>

  <button
    type="button"
    className="logout-button"
    title="Log out"
    aria-label="Log out"
    onClick={() => {
      logoutUser();
      localStorage.removeItem("fitness_access_token");
      localStorage.removeItem("fitness_user");
      setCurrentUser(null);
      setAuthPage("login");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }}
  >
    <span className="sidebar-icon" aria-hidden="true">⇥</span>
    {!sidebarCollapsed && <span className="sidebar-label">Log out</span>}
  </button>
</aside>


      <main className="dashboard-main" id="top">
        <header className="topbar">
          <div className="welcome">
            <div className="welcome-icon">♟</div>
            <div><span className="muted tiny">Good Morning</span><h1>Welcome Back</h1></div>
          </div>

          <label className="search-box">
            <span>⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search activities..." aria-label="Search activities" />
            {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search">×</button>}
          </label>

          <div className="top-actions">
            <button type="button" className="round-button notification-button" onClick={() => setShowNotifications(!showNotifications)} aria-label="Notifications">
              ♧<span className="notification-dot" />
            </button>

            <button type="button" className="profile-trigger" onClick={() => setProfileMenu(!profileMenu)}>
              <img
                src={profilePhoto || "https://ui-avatars.com/api/?name=" + encodeURIComponent(currentUser?.full_name || currentUser?.name || currentUser?.email?.split("@")[0] || "Fitness Member")}
                alt="Profile"
                title="Click to change profile photo"
                onClick={(event) => {
                  event.stopPropagation();
                  document.getElementById("profile-photo-upload")?.click();
                }}
              />
              <span>{currentUser?.full_name || currentUser?.name || currentUser?.email?.split("@")[0] || "Fitness Member"}</span>
              <span className="muted">⌄</span>
            </button>

            <input
              id="profile-photo-upload"
              type="file"
              accept="image/*"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;

                if (!file.type.startsWith("image/")) {
                  alert("Please select an image file.");
                  return;
                }

                if (file.size > 2 * 1024 * 1024) {
                  alert("Please choose an image smaller than 2 MB.");
                  event.target.value = "";
                  return;
                }

                const reader = new FileReader();
                reader.onload = () => {
                  try {
                    localStorage.setItem("fitness_profile_photo", reader.result);
                    setProfilePhoto(reader.result);
                  } catch {
                    alert("Could not save the photo. Please try a smaller image.");
                  }
                };
                reader.readAsDataURL(file);
                event.target.value = "";
              }}
            />

            <button type="button" className="theme-toggle" onClick={() => setDark(!dark)} aria-label="Toggle color theme" title="Toggle light and dark mode">
              {dark ? "☼" : "☾"}
            </button>

            {showNotifications && (
              <div className="floating-menu notification-menu">
                <strong>Notifications</strong>
                <p>You’re all set. Keep moving toward your goals!</p>
                <p className="muted">Remember to take breaks and stay hydrated.</p>
              </div>
            )}

            {profileMenu && (
              <div className="floating-menu profile-menu">
                <strong>{currentUser?.full_name || currentUser?.name || currentUser?.email?.split("@")[0] || "Fitness Member"}</strong>
                <p className="muted">Fitness member</p>
                <button type="button" onClick={() => { setProfileMenu(false); navigate("Profile"); }}>
                  View profile
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="dashboard-grid">
          <section className="workout-planner-section"><WorkoutPlanner /></section>

          

          <NutritionPlanner />

          
        </div>

        <footer className="dashboard-footer">
          <span>FITLIFE <b>●</b></span>
          <span>Your progress. Your pace. Your journey.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
