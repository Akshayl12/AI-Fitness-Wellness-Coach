
import React, { useEffect, useMemo, useState } from "react";
import "./WorkoutPlanner.css";

const STORAGE_KEY = "fitness_workout_planner_v1";

const EXERCISES = {
  beginner: {
    "Full Body": [
      {
        id: "squat",
        name: "Bodyweight Squat",
        muscle: "Legs & glutes",
        sets: 3,
        reps: "10–12 reps",
        rest: "60 sec",
        time: 5,
        equipment: "None",
        instructions:
          "Stand with feet shoulder-width apart. Push your hips back, bend your knees comfortably, then stand tall."
      },
      {
        id: "wall-pushup",
        name: "Wall Push-up",
        muscle: "Chest & arms",
        sets: 3,
        reps: "8–12 reps",
        rest: "60 sec",
        time: 4,
        equipment: "Wall",
        instructions:
          "Place your hands against a wall at chest height. Bend your elbows to bring your chest closer, then push away."
      },
      {
        id: "glute-bridge",
        name: "Glute Bridge",
        muscle: "Glutes & core",
        sets: 3,
        reps: "12 reps",
        rest: "45 sec",
        time: 4,
        equipment: "Mat",
        instructions:
          "Lie on your back with knees bent. Lift your hips while keeping your core engaged and lower back comfortable."
      },
      {
        id: "bird-dog",
        name: "Bird Dog",
        muscle: "Core & back",
        sets: 2,
        reps: "8 each side",
        rest: "45 sec",
        time: 4,
        equipment: "Mat",
        instructions:
          "From hands and knees, extend the opposite arm and leg. Keep your hips steady and return slowly."
      },
      {
        id: "march",
        name: "March in Place",
        muscle: "Cardio",
        sets: 2,
        reps: "60 sec",
        rest: "45 sec",
        time: 4,
        equipment: "None",
        instructions:
          "March comfortably, lift your knees, swing your arms, and maintain steady breathing."
      }
    ],

    Strength: [
      {
        id: "sit-stand",
        name: "Chair Sit-to-Stand",
        muscle: "Legs & glutes",
        sets: 3,
        reps: "8–12 reps",
        rest: "60 sec",
        time: 5,
        equipment: "Stable chair",
        instructions:
          "Sit on a stable chair, lean forward slightly, stand up, then sit down with control."
      },
      {
        id: "incline-pushup",
        name: "Incline Push-up",
        muscle: "Chest & arms",
        sets: 3,
        reps: "8–10 reps",
        rest: "60 sec",
        time: 5,
        equipment: "Stable counter",
        instructions:
          "Place your hands on a sturdy elevated surface. Keep your body aligned as you lower and push back."
      },
      {
        id: "calf-raise",
        name: "Calf Raise",
        muscle: "Calves",
        sets: 3,
        reps: "12 reps",
        rest: "45 sec",
        time: 4,
        equipment: "Optional chair",
        instructions:
          "Rise onto your toes, pause briefly, then lower your heels slowly. Use support for balance if needed."
      }
    ],

    Cardio: [
      {
        id: "brisk-walk",
        name: "Brisk Walk",
        muscle: "Cardiovascular",
        sets: 1,
        reps: "10–20 min",
        rest: "As needed",
        time: 15,
        equipment: "Comfortable shoes",
        instructions:
          "Walk at a pace that increases your breathing while still allowing you to speak."
      },
      {
        id: "step-touch",
        name: "Step Touch",
        muscle: "Cardio & legs",
        sets: 3,
        reps: "60 sec",
        rest: "45 sec",
        time: 5,
        equipment: "None",
        instructions:
          "Step from side to side, bringing your other foot in. Keep your movements controlled."
      },
      {
        id: "knee-raise",
        name: "Low-Impact Knee Raises",
        muscle: "Cardio & core",
        sets: 3,
        reps: "45 sec",
        rest: "45 sec",
        time: 5,
        equipment: "None",
        instructions:
          "Alternate lifting your knees to a comfortable height while keeping your torso upright."
      }
    ],

    Flexibility: [
      {
        id: "cat-cow",
        name: "Cat-Cow",
        muscle: "Spine & core",
        sets: 2,
        reps: "8 slow cycles",
        rest: "30 sec",
        time: 4,
        equipment: "Mat",
        instructions:
          "On hands and knees, gently round your back and then extend it comfortably. Coordinate movement with breathing."
      },
      {
        id: "hamstring",
        name: "Hamstring Stretch",
        muscle: "Hamstrings",
        sets: 2,
        reps: "20–30 sec each side",
        rest: "20 sec",
        time: 4,
        equipment: "Chair or mat",
        instructions:
          "Extend one leg with a soft knee and hinge forward until you feel a gentle stretch."
      },
      {
        id: "chest-stretch",
        name: "Chest Opener",
        muscle: "Chest & shoulders",
        sets: 2,
        reps: "20–30 sec",
        rest: "20 sec",
        time: 3,
        equipment: "None",
        instructions:
          "Gently draw your shoulders back and open your chest without forcing your range of motion."
      }
    ]
  },

  intermediate: {
    "Full Body": [
      {
        id: "squat-i",
        name: "Bodyweight Squat",
        muscle: "Legs & glutes",
        sets: 4,
        reps: "12–15 reps",
        rest: "60 sec",
        time: 6,
        equipment: "None",
        instructions:
          "Lower with control, keep your knees aligned with your toes, and stand tall."
      },
      {
        id: "pushup-i",
        name: "Push-up",
        muscle: "Chest & arms",
        sets: 3,
        reps: "8–12 reps",
        rest: "60 sec",
        time: 5,
        equipment: "Mat",
        instructions:
          "Keep your body aligned. Lower your chest with control and push back up. Use an incline variation if needed."
      },
      {
        id: "lunge-i",
        name: "Reverse Lunge",
        muscle: "Legs & glutes",
        sets: 3,
        reps: "10 each side",
        rest: "60 sec",
        time: 6,
        equipment: "None",
        instructions:
          "Step one foot back, bend both knees comfortably, then push through the front foot to return."
      },
      {
        id: "plank-i",
        name: "Forearm Plank",
        muscle: "Core",
        sets: 3,
        reps: "20–40 sec",
        rest: "45 sec",
        time: 4,
        equipment: "Mat",
        instructions:
          "Keep elbows beneath shoulders and maintain a comfortable straight line through your body."
      },
      {
        id: "climber-i",
        name: "Slow Mountain Climber",
        muscle: "Core & cardio",
        sets: 3,
        reps: "30 sec",
        rest: "45 sec",
        time: 4,
        equipment: "Mat",
        instructions:
          "From a high plank, bring one knee forward at a time while keeping your hips steady."
      }
    ],

    Strength: [
      {
        id: "split-squat",
        name: "Split Squat",
        muscle: "Legs & glutes",
        sets: 3,
        reps: "8–12 each side",
        rest: "60 sec",
        time: 6,
        equipment: "None",
        instructions:
          "Take a staggered stance and lower comfortably. Hold a stable support if you need help with balance."
      },
      {
        id: "incline-pushup-i",
        name: "Incline Push-up",
        muscle: "Chest & arms",
        sets: 4,
        reps: "10–12 reps",
        rest: "60 sec",
        time: 6,
        equipment: "Stable counter",
        instructions:
          "Keep your body aligned as you lower slowly and push away from the elevated surface."
      },
      {
        id: "hip-hinge",
        name: "Hip Hinge",
        muscle: "Glutes & hamstrings",
        sets: 3,
        reps: "12 reps",
        rest: "45 sec",
        time: 5,
        equipment: "None",
        instructions:
          "Bend your knees slightly, push your hips backward with a neutral back, then stand tall."
      },
      {
        id: "dead-bug",
        name: "Dead Bug",
        muscle: "Core",
        sets: 3,
        reps: "8 each side",
        rest: "45 sec",
        time: 5,
        equipment: "Mat",
        instructions:
          "Lie on your back and extend the opposite arm and leg slowly while keeping your core engaged."
      }
    ],

    Cardio: [
      {
        id: "walk-intervals",
        name: "Brisk Walk Intervals",
        muscle: "Cardiovascular",
        sets: 5,
        reps: "2 min brisk / 1 min easy",
        rest: "Easy pace between rounds",
        time: 15,
        equipment: "Comfortable shoes",
        instructions:
          "Alternate brisk walking with easier walking. Adjust your pace to allow comfortable recovery."
      },
      {
        id: "step-jacks",
        name: "Low-Impact Step Jacks",
        muscle: "Cardio",
        sets: 3,
        reps: "45 sec",
        rest: "45 sec",
        time: 5,
        equipment: "None",
        instructions:
          "Step one foot out at a time while raising your arms. Keep the movement controlled."
      },
      {
        id: "shadow-boxing",
        name: "Shadow Boxing",
        muscle: "Cardio & shoulders",
        sets: 3,
        reps: "60 sec",
        rest: "45 sec",
        time: 6,
        equipment: "None",
        instructions:
          "Alternate light punches into the air with relaxed shoulders and soft knees."
      }
    ],

    Flexibility: [
      {
        id: "hip-flexor",
        name: "Hip Flexor Stretch",
        muscle: "Hips",
        sets: 2,
        reps: "30 sec each side",
        rest: "20 sec",
        time: 4,
        equipment: "Mat",
        instructions:
          "Kneel with one foot forward and gently shift your hips forward until you feel a mild stretch."
      },
      {
        id: "thread-needle",
        name: "Thread the Needle",
        muscle: "Upper back & shoulders",
        sets: 2,
        reps: "8 each side",
        rest: "20 sec",
        time: 4,
        equipment: "Mat",
        instructions:
          "From hands and knees, slide one arm underneath the other and rotate gently."
      },
      {
        id: "figure-four",
        name: "Figure-Four Stretch",
        muscle: "Glutes & hips",
        sets: 2,
        reps: "30 sec each side",
        rest: "20 sec",
        time: 4,
        equipment: "Mat or chair",
        instructions:
          "Cross one ankle over the opposite thigh and hinge forward slightly for a gentle stretch."
      }
    ]
  }
};

const GOALS = [
  {
    value: "general",
    label: "General fitness",
    description: "Build a balanced routine"
  },
  {
    value: "strength",
    label: "Build strength",
    description: "Focus on strength exercises"
  },
  {
    value: "cardio",
    label: "Improve cardio",
    description: "Build stamina gradually"
  },
  {
    value: "flexibility",
    label: "Improve flexibility",
    description: "Focus on mobility and stretching"
  }
];

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

const WEEK_PLAN = {
  general: [
    "Full Body", "Cardio", "Flexibility", "Full Body",
    "Cardio", "Flexibility", "Rest"
  ],
  strength: [
    "Strength", "Cardio", "Strength", "Flexibility",
    "Strength", "Cardio", "Rest"
  ],
  cardio: [
    "Cardio", "Full Body", "Cardio", "Flexibility",
    "Cardio", "Full Body", "Rest"
  ],
  flexibility: [
    "Flexibility", "Full Body", "Flexibility", "Cardio",
    "Flexibility", "Full Body", "Rest"
  ]
};

function getTodayKey() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return {
        profile: {},
        sessions: [],
        weeklySchedule: {}
      };
    }

    const parsed = JSON.parse(saved);

    return {
      profile: parsed.profile || {},
      sessions: Array.isArray(parsed.sessions)
        ? parsed.sessions
        : [],
      weeklySchedule: parsed.weeklySchedule || {}
    };
  } catch {
    return {
      profile: {},
      sessions: [],
      weeklySchedule: {}
    };
  }
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function suggestedCategory(goal) {
  const categories = {
    general: "Full Body",
    strength: "Strength",
    cardio: "Cardio",
    flexibility: "Flexibility"
  };

  return categories[goal] || "Full Body";
}

function getExercises(level, category) {
  const levelKey =
    level === "intermediate" ? "intermediate" : "beginner";

  return EXERCISES[levelKey][category] || [];
}

export default function WorkoutPlanner() {
  const [initialData] = useState(loadData);

  const [goal, setGoal] = useState(
    initialData.profile.goal || "general"
  );

  const [level, setLevel] = useState(
    initialData.profile.level || "beginner"
  );

  const [duration, setDuration] = useState(
    Number(initialData.profile.duration) || 30
  );

  const [equipment, setEquipment] = useState(
    initialData.profile.equipment || "any"
  );

  const [selectedDate, setSelectedDate] = useState(getTodayKey());

  const [category, setCategory] = useState(
    suggestedCategory(initialData.profile.goal || "general")
  );

  const [sessions, setSessions] = useState(initialData.sessions);
  const [weeklySchedule, setWeeklySchedule] = useState(
    initialData.weeklySchedule
  );

  const [activeSession, setActiveSession] = useState(null);
  const [checkedExercises, setCheckedExercises] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile: { goal, level, duration, equipment },
          sessions,
          weeklySchedule
        })
      );
    } catch {
      setMessage(
        "Workout data could not be saved. Check your browser storage settings."
      );
    }
  }, [goal, level, duration, equipment, sessions, weeklySchedule]);

  const exercises = useMemo(
    () => getExercises(level, category),
    [level, category]
  );

  const selectedDaySessions = useMemo(
    () => sessions.filter((session) => session.date === selectedDate),
    [sessions, selectedDate]
  );

  const activityMinutes = exercises.reduce(
    (total, exercise) => total + exercise.time,
    0
  );

  const completedCount = checkedExercises.length;

  const progress = activeSession
    ? Math.round(
        (completedCount / activeSession.exerciseIds.length) * 100
      )
    : 0;

  const selectedGoal =
    GOALS.find((item) => item.value === goal) || GOALS[0];

  function changeGoal(nextGoal) {
    setGoal(nextGoal);
    setCategory(suggestedCategory(nextGoal));
    setActiveSession(null);
    setCheckedExercises([]);
    setMessage("");
  }

  function changeLevel(event) {
    setLevel(event.target.value);
    setActiveSession(null);
    setCheckedExercises([]);
    setMessage("");
  }

  function changeCategory(nextCategory) {
    setCategory(nextCategory);
    setActiveSession(null);
    setCheckedExercises([]);
    setMessage("");
  }

  function startWorkout() {
    if (!exercises.length) return;

    setActiveSession({
      id: makeId(),
      date: selectedDate,
      category,
      goal,
      level,
      exerciseIds: exercises.map((exercise) => exercise.id),
      startedAt: new Date().toISOString()
    });

    setCheckedExercises([]);
    setMessage("Workout started! Complete the exercises at your own pace.");
  }

  function toggleExercise(id) {
    setCheckedExercises((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function finishWorkout() {
    if (!activeSession) return;

    const completed =
      checkedExercises.length === activeSession.exerciseIds.length;

    const record = {
      ...activeSession,
      completedAt: new Date().toISOString(),
      completedExercises: checkedExercises.length,
      totalExercises: activeSession.exerciseIds.length,
      completed
    };

    setSessions((current) => [record, ...current].slice(0, 200));
    setActiveSession(null);
    setCheckedExercises([]);

    setMessage(
      completed
        ? "Great work! Your workout has been saved."
        : "Your partial workout has been saved to history."
    );
  }

  function cancelWorkout() {
    setActiveSession(null);
    setCheckedExercises([]);
    setMessage("Workout cancelled. This session was not saved.");
  }

  function updateSchedule(dayIndex, value) {
    setWeeklySchedule((current) => ({
      ...current,
      [dayIndex]: value
    }));
  }

  function resetSchedule() {
    setWeeklySchedule({});
    setMessage("Your weekly routine has been reset to its suggested plan.");
  }

  function deleteSession(id) {
    setSessions((current) =>
      current.filter((session) => session.id !== id)
    );
  }

  return (
    <main className="workout-planner">
      {/* HERO */}
      <header className="wp-hero">
        <div>
          <span className="wp-eyebrow">
            <span className="wp-pulse-dot" />
            YOUR PERSONAL FITNESS PLAN
          </span>

          <h1>
            Workout <span>Planner</span>
          </h1>

          <p>
            Build a routine that fits your goals, your fitness level,
            and your day.
          </p>
        </div>

        <div className="wp-hero-icon" aria-hidden="true">
          ✦
        </div>
      </header>

      {/* SUMMARY */}
      <section className="wp-summary-grid">
        <article className="wp-stat-card">
          <span className="wp-stat-icon">◷</span>
          <div>
            <p>Session target</p>
            <strong>{duration} <small>min</small></strong>
          </div>
        </article>

        <article className="wp-stat-card">
          <span className="wp-stat-icon">✓</span>
          <div>
            <p>Workouts saved</p>
            <strong>{sessions.length}</strong>
          </div>
        </article>

        <article className="wp-stat-card">
          <span className="wp-stat-icon">↗</span>
          <div>
            <p>Exercises today</p>
            <strong>
              {selectedDaySessions.reduce(
                (sum, session) =>
                  sum + (session.completedExercises || 0),
                0
              )}
            </strong>
          </div>
        </article>
      </section>

      {/* PERSONALIZATION */}
      <section className="wp-panel">
        <div className="wp-section-heading">
          <div>
            <span className="wp-kicker">01 / PERSONALIZE</span>
            <h2>Make it yours</h2>
          </div>

          <span className="wp-pill">YOUR PREFERENCES</span>
        </div>

        <div className="wp-goal-grid">
          {GOALS.map((item) => (
            <button
              type="button"
              key={item.value}
              className={`wp-goal-option ${
                goal === item.value ? "is-selected" : ""
              }`}
              onClick={() => changeGoal(item.value)}
              aria-pressed={goal === item.value}
            >
              <span className="wp-goal-check">
                {goal === item.value ? "✓" : "+"}
              </span>

              <strong>{item.label}</strong>
              <small>{item.description}</small>
            </button>
          ))}
        </div>

        <div className="wp-settings-grid">
          <label className="wp-field">
            <span>Experience level</span>

            <select value={level} onChange={changeLevel}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
            </select>
          </label>

          <label className="wp-field">
            <span>Available equipment</span>

            <select
              value={equipment}
              onChange={(event) => setEquipment(event.target.value)}
            >
              <option value="any">Any / flexible</option>
              <option value="none">No equipment</option>
              <option value="home">Home basics</option>
              <option value="gym">Gym access</option>
            </select>
          </label>

          <label className="wp-field wp-duration-field">
            <span>
              Time available <strong>{duration} min</strong>
            </span>

            <input
              type="range"
              min="10"
              max="60"
              step="5"
              value={duration}
              onChange={(event) =>
                setDuration(Number(event.target.value))
              }
            />

            <span className="wp-range-labels">
              <small>10 min</small>
              <small>60 min</small>
            </span>
          </label>
        </div>

        <p className="wp-personalized-note">
          <strong>Your focus:</strong> {selectedGoal.description}.
          Suggested workout: <strong>{suggestedCategory(goal)}</strong>.
          Choose exercises and rest periods that suit your ability.
        </p>
      </section>

      {/* WORKOUT BUILDER */}
      <section className="wp-panel">
        <div className="wp-section-heading">
          <div>
            <span className="wp-kicker">02 / BUILD YOUR SESSION</span>
            <h2>Plan your workout</h2>
          </div>

          <label className="wp-date-field">
            <span>Workout date</span>

            <input
              type="date"
              value={selectedDate}
              max={getTodayKey()}
              onChange={(event) => {
                setSelectedDate(event.target.value);
                setMessage("");
              }}
            />
          </label>
        </div>

        <div className="wp-category-tabs" role="group" aria-label="Workout category">
          {["Full Body", "Strength", "Cardio", "Flexibility"].map(
            (item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "is-active" : ""}
                aria-pressed={category === item}
                onClick={() => changeCategory(item)}
              >
                {item}
              </button>
            )
          )}
        </div>

        <div className="wp-workout-intro">
          <div>
            <span className="wp-kicker">YOUR SESSION</span>

            <h3>
              {category}
              <span> · </span>
              {level === "beginner" ? "Beginner" : "Intermediate"}
            </h3>

            <p>
              {exercises.length} exercises · approximately{" "}
              {activityMinutes} activity minutes
            </p>
          </div>

          <span className="wp-duration-badge">
            ◷ {duration} min target
          </span>
        </div>

        {activeSession && (
          <div className="wp-active-progress">
            <div className="wp-progress-copy">
              <strong>Workout in progress</strong>
              <span>
                {completedCount} of {activeSession.exerciseIds.length} completed
              </span>
            </div>

            <div
              className="wp-progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label="Workout completion"
            >
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="wp-exercise-list">
          {exercises.map((exercise, index) => {
            const checked = checkedExercises.includes(exercise.id);

            return (
              <article
                key={exercise.id}
                className={`wp-exercise-card ${
                  checked ? "is-complete" : ""
                }`}
              >
                <div className="wp-exercise-number">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div className="wp-exercise-content">
                  <div className="wp-exercise-topline">
                    <span className="wp-muscle-tag">
                      {exercise.muscle}
                    </span>

                    <span className="wp-exercise-time">
                      ◷ {exercise.time} min
                    </span>
                  </div>

                  <h4>{exercise.name}</h4>

                  <p className="wp-exercise-instructions">
                    {exercise.instructions}
                  </p>

                  <div className="wp-exercise-metrics">
                    <span>
                      <strong>{exercise.sets}</strong> sets
                    </span>

                    <span>
                      <strong>{exercise.reps}</strong>
                    </span>

                    <span>
                      <strong>{exercise.rest}</strong> rest
                    </span>
                  </div>

                  <p className="wp-equipment">
                    <span>Equipment:</span> {exercise.equipment}
                  </p>
                </div>

                {activeSession && (
                  <label className="wp-complete-check">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleExercise(exercise.id)}
                    />

                    <span>{checked ? "Done" : "Mark done"}</span>
                  </label>
                )}
              </article>
            );
          })}
        </div>

        <div className="wp-session-actions">
          {!activeSession ? (
            <button
              type="button"
              className="wp-primary-button"
              onClick={startWorkout}
            >
              Start workout <span>→</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className="wp-primary-button"
                onClick={finishWorkout}
              >
                Save workout <span>✓</span>
              </button>

              <button
                type="button"
                className="wp-secondary-button"
                onClick={cancelWorkout}
              >
                Cancel session
              </button>
            </>
          )}

          <span className="wp-action-hint">
            Rest when needed. Stop if you experience pain, dizziness,
            or unusual shortness of breath.
          </span>
        </div>

        {message && (
          <p className="wp-message" role="status">
            {message}
          </p>
        )}
      </section>

      {/* WEEKLY SCHEDULE */}
      <section className="wp-panel">
        <div className="wp-section-heading">
          <div>
            <span className="wp-kicker">03 / WEEKLY ROUTINE</span>
            <h2>Your week at a glance</h2>
          </div>

          <span className="wp-pill">EDITABLE</span>
        </div>

        <p className="wp-muted-copy">
          Change any day's suggested activity. Your schedule is saved
          in this browser.
        </p>

        <div className="wp-week-grid">
          {DAYS.map((day, index) => {
            const suggested = WEEK_PLAN[goal][index];
            const value = weeklySchedule[index] ?? suggested;

            return (
              <label
                key={day}
                className={`wp-week-day ${
                  value === "Rest" ? "is-rest" : ""
                }`}
              >
                <span>{day}</span>

                <select
                  aria-label={`${day} workout`}
                  value={value}
                  onChange={(event) =>
                    updateSchedule(index, event.target.value)
                  }
                >
                  <option>Full Body</option>
                  <option>Strength</option>
                  <option>Cardio</option>
                  <option>Flexibility</option>
                  <option>Rest</option>
                </select>

                <small>
                  {value === "Rest"
                    ? "Recovery matters"
                    : value === "Cardio"
                    ? "Build stamina"
                    : value === "Flexibility"
                    ? "Move with ease"
                    : value === "Strength"
                    ? "Build strength"
                    : "Balanced movement"}
                </small>
              </label>
            );
          })}
        </div>

        <button
          type="button"
          className="wp-text-button"
          onClick={resetSchedule}
        >
          Reset to suggested routine ↺
        </button>
      </section>

      {/* WORKOUT HISTORY */}
      <section className="wp-panel">
        <div className="wp-section-heading">
          <div>
            <span className="wp-kicker">04 / KEEP SHOWING UP</span>
            <h2>Workout history</h2>
          </div>

          <span className="wp-pill">
            {sessions.length} SAVED
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="wp-empty-state">
            <span aria-hidden="true">✦</span>
            <h3>Your progress starts here</h3>
            <p>
              Start a workout and save your session to see it appear
              in your history.
            </p>
          </div>
        ) : (
          <div className="wp-history-list">
            {sessions.map((session) => (
              <article className="wp-history-item" key={session.id}>
                <div className="wp-history-icon">
                  {session.completed ? "✓" : "◷"}
                </div>

                <div className="wp-history-main">
                  <strong>{session.category} workout</strong>

                  <span>{session.date}</span>

                  <small>
                    {session.completedExercises} of{" "}
                    {session.totalExercises} exercises completed
                  </small>
                </div>

                <span
                  className={`wp-history-status ${
                    session.completed ? "is-complete" : ""
                  }`}
                >
                  {session.completed ? "Completed" : "Partial"}
                </span>

                <button
                  type="button"
                  className="wp-delete-session"
                  aria-label={`Delete workout on ${session.date}`}
                  onClick={() => deleteSession(session.id)}
                >
                  ×
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* SAFETY */}
      <aside className="wp-safety-note">
        <span aria-hidden="true">ⓘ</span>

        <div>
          <strong>Move safely</strong>

          <p>
            These are general fitness suggestions, not medical advice.
            Warm up before exercising, use controlled technique, and
            select a manageable difficulty. Stop if you experience pain,
            dizziness, chest discomfort, or unusual breathlessness.
            If you have a health condition or injury, consult a qualified
            healthcare professional about suitable activities.
          </p>
        </div>
      </aside>

      <p className="wp-storage-note">
        Workout preferences, schedule, and history are stored locally
        in this browser. They are not synced to your account or database.
      </p>
    </main>
  );
}
