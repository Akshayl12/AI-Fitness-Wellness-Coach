
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

// Reusable authentication headers
function getAuthHeaders() {
  const token = localStorage.getItem("fitness_access_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

async function readResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || fallbackMessage);
  }

  return data;
}

export async function registerUser(name, email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  return readResponse(response, "Registration failed");
}

export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await readResponse(response, "Login failed");

  localStorage.setItem("fitness_access_token", data.access_token);
  localStorage.setItem("fitness_user", JSON.stringify(data.user));

  return data;
}

export async function getCurrentUser() {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: getAuthHeaders(),
  });

  return readResponse(response, "Could not load user");
}

export function logoutUser() {
  localStorage.removeItem("fitness_access_token");
  localStorage.removeItem("fitness_user");
}

export async function getFitnessProfile() {
  const response = await fetch(`${API_BASE_URL}/profile`, {
    headers: getAuthHeaders(),
  });

  return readResponse(response, "Could not load fitness profile");
}

export async function saveFitnessProfile(profile) {
  const response = await fetch(`${API_BASE_URL}/profile`, {
    method: "PUT",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(profile),
  });

  return readResponse(response, "Could not save fitness profile");
}

export async function generateWorkout() {
  const response = await fetch(`${API_BASE_URL}/workout/generate`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      Accept: "application/json",
    },
  });

  return readResponse(response, "Could not generate workout");
}

// NEW: Fetch saved workout history
export async function getWorkoutHistory() {
  const response = await fetch(`${API_BASE_URL}/workout/history`, {
    headers: {
      ...getAuthHeaders(),
      Accept: "application/json",
    },
  });

  return readResponse(response, "Could not load workout history");
}

export async function sendChatMessage(message, conversationHistory = []) {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      message,
      conversation_history: conversationHistory,
    }),
  });

  const data = await readResponse(
    response,
    "The AI coach could not respond."
  );

  return data.reply;
}

export async function saveWellnessLog(wellnessData) {
  const response = await fetch(`${API_BASE_URL}/wellness/log`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(wellnessData),
  });

  return readResponse(response, "Could not save wellness entry");
}

export async function getWellnessHistory() {
  const response = await fetch(`${API_BASE_URL}/wellness/history`, {
    headers: {
      ...getAuthHeaders(),
      Accept: "application/json",
    },
  });

  return readResponse(response, "Could not load wellness history");
}

export async function getFoodHistory() {
  const response = await fetch(`${API_BASE_URL}/food-history`, {
    headers: {
      ...getAuthHeaders(),
      Accept: "application/json",
    },
  });

  return readResponse(response, "Could not load food history");
}

export async function getWeeklyWellnessAnalysis() {
  const response = await fetch(
    `${API_BASE_URL}/wellness/weekly-analysis`,
    {
      headers: {
        ...getAuthHeaders(),
        Accept: "application/json",
      },
    }
  );

  return readResponse(
    response,
    "Could not load weekly wellness analysis"
  );
}


export async function generateMealPlan({
  dailyBudget = 200,
  dietPreference = "both",
  mealsPerDay = 4,
} = {}) {
  const params = new URLSearchParams({
    daily_budget: String(dailyBudget),
    diet_preference: dietPreference,
    meals_per_day: String(mealsPerDay),
  });

  const response = await fetch(
    `${API_BASE_URL}/meal-plan/generate?${params.toString()}`,
    {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        Accept: "application/json",
      },
    }
  );

  return readResponse(response, "Could not generate meal plan");
}
export async function generateRecipes({
  ingredients = "",
  dietaryPreference = "Any",
  maxCookingTime = 30,
  budget = 200,
  photo = null,
}) {
  const formData = new FormData();

  formData.append("ingredients", ingredients);
  formData.append("dietary_preference", dietaryPreference);
  formData.append("max_cooking_time", String(maxCookingTime));
  formData.append("budget", String(budget));

  if (photo) {
    formData.append("photo", photo);
  }

  const response = await fetch(
    `${API_BASE_URL}/cook-with-ingredients/generate`,
    {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        Accept: "application/json",
      },
      body: formData,
    }
  );

  return readResponse(
    response,
    "Could not generate recipes. Please try again."
  );
}

export async function recommendExerciseReplacements({
  exercise,
  equipment = "No equipment",
  space = "Small room",
  difficulty = "Beginner",
  preference = "General fitness",
}) {
  const formData = new FormData();

  formData.append("exercise", exercise);
  formData.append("equipment", equipment);
  formData.append("space", space);
  formData.append("difficulty", difficulty);
  formData.append("preference", preference);

  const response = await fetch(
    `${API_BASE_URL}/smart-exercise-replacement`,
    {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        Accept: "application/json",
      },
      body: formData,
    }
  );

  return readResponse(
    response,
    "Could not generate exercise alternatives. Please try again."
  );
}

export async function rescheduleWorkout({
  missed,
  reason,
  days,
  minutes,
}) {
  const formData = new FormData();
  formData.append("missed", missed);
  formData.append("reason", reason);
  formData.append("days", String(days));
  formData.append("minutes", String(minutes));

  const response = await fetch(
    `${API_BASE_URL}/workout/reschedule`,
    {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        Accept: "application/json",
      },
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Could not reschedule your workout."
    );
  }

  return data;
}
