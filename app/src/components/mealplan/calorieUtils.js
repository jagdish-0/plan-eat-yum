const normalizeNumber = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
};

const getCaloriesPerServing = (recipe) => {
  if (!recipe) return 0;

  const caloriesPerServing = normalizeNumber(recipe.caloriesPerServing);
  if (caloriesPerServing !== null && caloriesPerServing > 0) {
    return Math.round(caloriesPerServing);
  }

  const calories = normalizeNumber(recipe.calories);
  if (calories !== null && calories > 0) return Math.round(calories);

  const totalCalories = normalizeNumber(recipe.totalCalories);
  const servings = normalizeNumber(recipe.servings);
  if (totalCalories !== null && totalCalories > 0 && servings && servings > 0) {
    return Math.round(totalCalories / servings);
  }

  return 0;
};

export const getRecipeCalories = (recipe) => getCaloriesPerServing(recipe);

export const getRecipeCaloriesForServings = (recipe, servings = 1) => {
  const caloriesPerServing = getCaloriesPerServing(recipe);
  const normalizedServings = normalizeNumber(servings);
  if (!normalizedServings || normalizedServings <= 0) return caloriesPerServing;
  return Math.round(caloriesPerServing * normalizedServings);
};

export const getDateKey = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

export const getTotalCaloriesForDate = (selectedMeals, date) => {
  const dateKey = getDateKey(date);
  if (!dateKey || !selectedMeals) return 0;

  return Object.entries(selectedMeals).reduce((sum, [mealKey, recipe]) => {
    if (!mealKey.startsWith(`${dateKey}-`)) return sum;
    return sum + getRecipeCalories(recipe);
  }, 0);
};

export const getRemainingCaloriesForMealSlot = (
  selectedMeals,
  date,
  mealType,
  dailyCalorieGoal,
) => {
  if (dailyCalorieGoal === null || dailyCalorieGoal === undefined) return null;
  const dateKey = getDateKey(date);
  if (!dateKey || !mealType) return dailyCalorieGoal;

  const slotKey = `${dateKey}-${mealType}`;
  const currentMealCalories = getRecipeCalories(selectedMeals?.[slotKey]);
  const totalCalories = getTotalCaloriesForDate(selectedMeals, date);

  return dailyCalorieGoal - (totalCalories - currentMealCalories);
};

const getStoredUser = () => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("user");
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const findUserCalorieGoal = (user) => {
  if (!user || typeof user !== "object") return null;

  const directCandidates = [
    user.dailyCalories,
    user.dailyCalorieGoal,
    user.calorieGoal,
    user.targetCalories,
    user.calorieTarget,
  ];

  for (const value of directCandidates) {
    const parsed = normalizeNumber(value);
    if (parsed !== null && parsed >= 800 && parsed <= 8000) {
      return Math.round(parsed);
    }
  }

  if (user.profile && typeof user.profile === "object") {
    return findUserCalorieGoal(user.profile);
  }

  return null;
};

export const getInitialDailyCalorieGoal = () => {
  if (typeof window === "undefined") return null;

  const explicitGoal = normalizeNumber(
    localStorage.getItem("dailyCalorieGoal"),
  );
  if (explicitGoal !== null && explicitGoal >= 800 && explicitGoal <= 8000) {
    return Math.round(explicitGoal);
  }

  const fromUser = findUserCalorieGoal(getStoredUser());
  if (fromUser !== null) return fromUser;

  return null;
};

export const getRecommendedRecipes = ({
  recipes,
  selectedMeals,
  date,
  mealType,
  dailyCalorieGoal,
  limit = 4,
}) => {
  if (
    !Array.isArray(recipes) ||
    !date ||
    !mealType ||
    dailyCalorieGoal === null ||
    dailyCalorieGoal === undefined
  )
    return [];

  const remainingCalories = getRemainingCaloriesForMealSlot(
    selectedMeals,
    date,
    mealType,
    dailyCalorieGoal,
  );

  return recipes
    .filter((recipe) => getRecipeCalories(recipe) > 0)
    .map((recipe) => {
      const recipeCalories = getRecipeCalories(recipe);
      const overBudgetPenalty =
        remainingCalories > 0 && recipeCalories > remainingCalories
          ? (recipeCalories - remainingCalories) * 0.35
          : 0;
      const score =
        Math.abs(recipeCalories - remainingCalories) + overBudgetPenalty;

      return {
        ...recipe,
        recommendationScore: score,
      };
    })
    .sort((a, b) => a.recommendationScore - b.recommendationScore)
    .slice(0, limit);
};
