const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

export function notifySessionExpired() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("feasto:session-expired"));
  }
}

// TheMealDB vegetarian-friendly categories
const VEG_CATEGORIES = new Set([
  "Vegetarian",
  "Vegan",
  "Dessert",
  "Pasta",
  "Starter",
  "Side",
  "Breakfast",
  "Miscellaneous",
]);

const NON_VEG_ALLOWED_KEYWORDS = [
  "chicken",
  "egg",
  "eggs",
  "omelette",
  "omelet",
  "omlette",
];
const NON_VEG_ALLOWED_REGEX = /\b(chicken|eggs?|omelette|omelet|omlette)\b/i;
const NON_VEG_BLOCKED_KEYWORDS = [
  "beef",
  "pork",
  "lamb",
  "mutton",
  "goat",
  "bacon",
  "ham",
];

const isVegetarianCategory = (category = "") => VEG_CATEGORIES.has(category);

const buildRecipeText = (recipe) => {
  const ingredientsText = Array.isArray(recipe?.ingredients)
    ? recipe.ingredients.join(" ")
    : "";
  return [
    recipe?.name || "",
    recipe?.instructions || "",
    ingredientsText,
    recipe?.mealCategory || recipe?.category || "",
  ]
    .join(" ")
    .toLowerCase();
};

const hasAllowedNonVegKeywords = (text = "") =>
  NON_VEG_ALLOWED_REGEX.test(text);

const hasBlockedNonVegKeywords = (text = "") =>
  NON_VEG_BLOCKED_KEYWORDS.some((k) => text.includes(k));

const deriveDietCategory = (recipe) => {
  const text = buildRecipeText(recipe);
  // Eggs/chicken should always be treated as non-veg, even in "Breakfast" etc.
  if (hasAllowedNonVegKeywords(text)) return "Non-Vegetarian";
  if (isVegetarianCategory(recipe?.mealCategory || recipe?.category || "")) {
    return "Vegetarian";
  }
  return "Non-Vegetarian";
};

const isAllowedRecipe = (recipe) => {
  if (!recipe) return false;
  const text = buildRecipeText(recipe);
  if (hasBlockedNonVegKeywords(text)) return false;
  if (hasAllowedNonVegKeywords(text)) return true;
  return isVegetarianCategory(recipe.mealCategory || recipe.category || "");
};

const sortVegFirst = (list) =>
  [...list].sort((a, b) => {
    const aIndian = String(a?.area || "").toLowerCase() === "indian";
    const bIndian = String(b?.area || "").toLowerCase() === "indian";
    if (aIndian !== bIndian) return aIndian ? -1 : 1;

    const aVeg = a?.category === "Vegetarian";
    const bVeg = b?.category === "Vegetarian";
    if (aVeg === bVeg) return 0;
    return aVeg ? -1 : 1;
  });

/**
 * Split a block of instructions into individual step strings.
 * TheMealDB uses "\r\n" line breaks and sometimes numbered prefixes.
 */
function parseSteps(instructions) {
  if (!instructions) return [];
  return instructions
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 5);
}

/**
 * Normalize a raw backend recipe object into the shape expected by all components.
 */
export function normalizeRecipe(r) {
  if (!r) return null;
  const steps = parseSteps(r.instructions);
  const resolvedDietType =
    r.dietType === "Vegetarian" || r.dietType === "Non-Vegetarian"
      ? r.dietType
      : deriveDietCategory({
          name: r.name || r.strMeal || "",
          mealCategory: r.category || r.strCategory || "",
          instructions: r.instructions || r.strInstructions || "",
          ingredients: r.ingredients || [],
        });
  return {
    id: r.mealId ?? r.id,
    name: r.name || "",
    // foodType for Veg/Non-Veg badge in existing components
    category: resolvedDietType,
    mealCategory: r.category || "", // actual TheMealDB category name
    area: r.area || "",
    image: r.image || "/images/placeholder.jpg",
    instructions: r.instructions || "",
    steps: steps.length ? steps : r.instructions ? [r.instructions] : [],
    ingredients: r.ingredients || [],
    calories: r.estimatedCalories || 0,
    servings: 4,
    prepTime: null,
    cookTime: null,
    difficulty: null,
  };
}

async function apiFetch(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

export async function searchRecipes(query) {
  if (!query || !query.trim()) return [];
  const data = await apiFetch(
    `/recipes/search?q=${encodeURIComponent(query.trim())}`,
  );
  if (!Array.isArray(data)) return [];
  return sortVegFirst(
    data.map(normalizeRecipe).filter(Boolean).filter(isAllowedRecipe),
  );
}

export async function getCategories() {
  const data = await apiFetch("/recipes/categories");
  if (!Array.isArray(data)) return [];

  const filtered = data.filter((cat) => {
    const categoryName = cat?.name || "";
    if (isVegetarianCategory(categoryName)) return true;
    return /chicken|egg/i.test(categoryName);
  });

  return filtered.sort((a, b) => {
    const aVeg = isVegetarianCategory(a?.name || "");
    const bVeg = isVegetarianCategory(b?.name || "");
    if (aVeg === bVeg) return (a?.name || "").localeCompare(b?.name || "");
    return aVeg ? -1 : 1;
  });
}

export async function getRecipesByCategory(category) {
  const data = await apiFetch(
    `/recipes/category/${encodeURIComponent(category)}`,
  );
  if (!Array.isArray(data)) return [];

  const mapped = data
    .map((r) => ({
      id: r.mealId,
      name: r.name,
      image: r.image || "/images/placeholder.jpg",
      mealCategory: category,
      calories: 0,
      ingredients: [],
      steps: [],
      instructions: "",
      servings: 4,
    }))
    .map((recipe) => ({
      ...recipe,
      category: deriveDietCategory(recipe),
    }));

  return sortVegFirst(mapped.filter(isAllowedRecipe));
}

const AREA_ALIASES = {
  indian: "India",
};

export async function getRecipesByArea(area, limit = 24) {
  const rawArea = String(area || "").trim();
  if (!rawArea) return [];
  const resolvedArea = AREA_ALIASES[rawArea.toLowerCase()] || rawArea;
  const data = await apiFetch(
    `/recipes/area/${encodeURIComponent(resolvedArea)}?limit=${encodeURIComponent(String(limit))}`,
  );
  if (!Array.isArray(data)) return [];
  return sortVegFirst(
    data.map(normalizeRecipe).filter(Boolean).filter(isAllowedRecipe),
  );
}

export async function getRecipeById(id) {
  const response = await fetch(`/api/cook?id=${encodeURIComponent(id)}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Could not load recipe");
  return data.recipes?.[0] || null;
}

export async function getRandomRecipe() {
  for (let i = 0; i < 6; i++) {
    const data = await apiFetch("/recipes/random");
    const normalized = normalizeRecipe(data);
    if (normalized && isAllowedRecipe(normalized)) return normalized;
  }
  return null;
}

export async function getSavedRecipesForCurrentUser(user) {
  if (!user?.id) return [];

  const response = await fetch("/api/account/me/saved-recipes", {
    headers: {
      
    },
  });

  if (response.status === 401 || response.status === 404) {
    if (response.status === 401) notifySessionExpired();
    return [];
  }

  if (!response.ok) {
    throw new Error("Could not load saved recipes.");
  }

  const data = await response.json();
  return Array.isArray(data) ? data.map((mealId) => String(mealId)) : [];
}

export async function toggleSavedRecipe(user, mealId, shouldSave) {
  if (!user?.id || !mealId) {
    return [];
  }

  const response = await fetch(
    `/api/account/me/saved-recipes/${encodeURIComponent(String(mealId))}`,
    {
      method: shouldSave ? "POST" : "DELETE",
      headers: {
        
        "Content-Type": "application/json",
      },
    },
  );

  if (response.status === 401) {
    notifySessionExpired();
    throw new Error("Please log in to save recipes.");
  }

  if (response.status === 404) {
    throw new Error("Recipe not found.");
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message || "Could not update saved recipes.");
  }

  const payload = await response.json().catch(() => []);
  return Array.isArray(payload) ? payload.map((value) => String(value)) : [];
}

