
MEAL_DATABASE = [
    {
        "name": "Poha with peanuts",
        "meal_type": "Breakfast",
        "diet": "vegetarian",
        "cost": 25,
        "protein_g": 6,
        "description": "Poha with vegetables and peanuts.",
    },
    {
        "name": "Idli with sambar",
        "meal_type": "Breakfast",
        "diet": "vegetarian",
        "cost": 30,
        "protein_g": 8,
        "description": "Steamed idlis with a bowl of sambar.",
    },
    {
        "name": "Egg bhurji with roti",
        "meal_type": "Breakfast",
        "diet": "non-vegetarian",
        "cost": 35,
        "protein_g": 14,
        "description": "Scrambled eggs with onions, tomatoes and roti.",
    },
    {
        "name": "Dal, rice and seasonal vegetables",
        "meal_type": "Lunch",
        "diet": "vegetarian",
        "cost": 50,
        "protein_g": 12,
        "description": "A balanced plate of dal, rice and vegetables.",
    },
    {
        "name": "Rajma rice",
        "meal_type": "Lunch",
        "diet": "vegetarian",
        "cost": 45,
        "protein_g": 12,
        "description": "Kidney bean curry served with rice.",
    },
    {
        "name": "Chicken curry with rice",
        "meal_type": "Lunch",
        "diet": "non-vegetarian",
        "cost": 70,
        "protein_g": 25,
        "description": "A modest serving of chicken curry with rice.",
    },
    {
        "name": "Roasted chana and banana",
        "meal_type": "Snack",
        "diet": "vegetarian",
        "cost": 20,
        "protein_g": 6,
        "description": "Roasted chickpeas with one banana.",
    },
    {
        "name": "Boiled eggs",
        "meal_type": "Snack",
        "diet": "non-vegetarian",
        "cost": 20,
        "protein_g": 12,
        "description": "Two boiled eggs.",
    },
    {
        "name": "Roti with dal",
        "meal_type": "Dinner",
        "diet": "vegetarian",
        "cost": 40,
        "protein_g": 10,
        "description": "Roti with a serving of dal.",
    },
    {
        "name": "Egg curry with rice",
        "meal_type": "Dinner",
        "diet": "non-vegetarian",
        "cost": 45,
        "protein_g": 14,
        "description": "Egg curry served with rice.",
    },
]


def generate_meal_plan(
    daily_budget: int = 200,
    diet_preference: str = "both",
    meals_per_day: int = 4,
):
    if daily_budget < 1 or daily_budget > 10000:
        raise ValueError("Daily budget must be between ₹1 and ₹10,000.")

    if diet_preference not in {
        "vegetarian",
        "non-vegetarian",
        "both",
    }:
        raise ValueError("Invalid food preference.")

    if meals_per_day not in {3, 4, 5}:
        raise ValueError("Meals per day must be 3, 4, or 5.")

    available_meals = [
        meal
        for meal in MEAL_DATABASE
        if diet_preference == "both"
        or meal["diet"] == diet_preference
    ]

    meal_order = ["Breakfast", "Lunch", "Snack", "Dinner"]

    if meals_per_day == 3:
        meal_order = ["Breakfast", "Lunch", "Dinner"]
    elif meals_per_day == 5:
        meal_order = [
            "Breakfast",
            "Snack",
            "Lunch",
            "Snack",
            "Dinner",
        ]

    selected_meals = []
    used_names = set()
    remaining_budget = daily_budget

    for meal_type in meal_order:
        candidates = [
            meal
            for meal in available_meals
            if meal["meal_type"] == meal_type
            and meal["name"] not in used_names
            and meal["cost"] <= remaining_budget
        ]

        if not candidates:
            continue

        chosen = candidates[0]
        selected_meals.append(chosen)
        used_names.add(chosen["name"])
        remaining_budget -= chosen["cost"]

    total_cost = sum(meal["cost"] for meal in selected_meals)
    total_protein = sum(
        meal["protein_g"] for meal in selected_meals
    )

    return {
        "daily_budget": daily_budget,
        "total_estimated_cost": total_cost,
        "remaining_budget": daily_budget - total_cost,
        "total_estimated_protein_g": total_protein,
        "meals": selected_meals,
        "note": (
            "Prices and protein values are estimates. "
            "Actual costs and nutrition vary by portion, location "
            "and preparation."
        ),
    }
