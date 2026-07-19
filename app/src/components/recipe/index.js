"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { FaUtensils } from "react-icons/fa";
import { motion } from "framer-motion";
import { RecipeListSkeleton } from "@/components/ui/LoadingSkeleton";
import { getRecipeCalories } from "../mealplan/calorieUtils";
import {
  searchRecipes,
  getCategories,
  getRecipesByCategory,
  getRecipesByArea,
} from "@/lib/api";

const API_LOAD_SEEDS = [
  "indian",
  "a",
  "e",
  "i",
  "o",
  "u",
  "chicken",
  "egg",
  "rice",
  "salad",
  "pasta",
  "curry",
];

const mergeUniqueById = (current, incoming) => {
  const seen = new Set(current.map((r) => String(r.id)));
  const merged = [...current];
  for (const recipe of incoming) {
    const key = String(recipe.id);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(recipe);
    }
  }
  return merged;
};

const getInitialRecipeBatch = async () => {
  const prioritized = await getRecipesByArea("India", 24);
  if (prioritized.length > 0) return prioritized;
  return searchRecipes("a");
};

const Recipe = () => {
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [error, setError] = useState(null);
  const [apiSeedIndex, setApiSeedIndex] = useState(1);
  const [hasMoreApiResults, setHasMoreApiResults] = useState(true);
  const [imagesLoaded, setImagesLoaded] = useState(new Set());
  const [minCalories, setMinCalories] = useState("");
  const [maxCalories, setMaxCalories] = useState("");
  const debounceTimer = useRef(null);

  useEffect(() => {
    // Load categories and initial recipes on mount
    const init = async () => {
      try {
        const cats = await getCategories();
        setCategories(cats);
      } catch {
        // categories optional
      }
      try {
        setIsLoading(true);
        const initial = await getInitialRecipeBatch();
        setRecipes(initial);
        setApiSeedIndex(1);
        setHasMoreApiResults(API_LOAD_SEEDS.length > 1);
      } catch {
        setError("Could not load recipes. Make sure the backend is running.");
      } finally {
        setIsLoading(false);
        setIsInitialLoad(false);
      }
    };
    init();
  }, []);

  const fetchByCategory = useCallback(async (cat) => {
    setIsLoading(true);
    setError(null);
    try {
      const results =
        cat === "all"
          ? await getInitialRecipeBatch()
          : await getRecipesByCategory(cat);
      setRecipes(results);
      if (cat === "all") {
        setApiSeedIndex(1);
        setHasMoreApiResults(API_LOAD_SEEDS.length > 1);
      } else {
        setHasMoreApiResults(false);
      }
    } catch {
      setError("Failed to load recipes for this category.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setSearchQuery("");
    fetchByCategory(cat);
  };

  const handleSearchChange = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    clearTimeout(debounceTimer.current);
    if (!q.trim()) {
      // reset to default
      setSelectedCategory("all");
      fetchByCategory("all");
      return;
    }
    debounceTimer.current = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const results = await searchRecipes(q);
        setRecipes(results);
        setSelectedCategory("all");
        setHasMoreApiResults(false);
      } catch {
        setError("Search failed. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }, 500);
  };

  const handleLoadMoreRecipes = async () => {
    if (
      !hasMoreApiResults ||
      isLoadingMore ||
      searchQuery ||
      selectedCategory !== "all"
    ) {
      return;
    }

    setIsLoadingMore(true);
    setError(null);

    try {
      let localSeedIndex = apiSeedIndex;
      let mergedAny = false;

      // Try a couple of seeds per click so user sees new cards even with overlaps.
      for (
        let attempts = 0;
        attempts < 2 && localSeedIndex < API_LOAD_SEEDS.length;
        attempts++
      ) {
        const seed = API_LOAD_SEEDS[localSeedIndex];
        const nextBatch = await searchRecipes(seed);
        setRecipes((prev) => {
          const merged = mergeUniqueById(prev, nextBatch);
          if (merged.length > prev.length) mergedAny = true;
          return merged;
        });
        localSeedIndex += 1;
      }

      setApiSeedIndex(localSeedIndex);

      if (localSeedIndex >= API_LOAD_SEEDS.length) {
        setHasMoreApiResults(false);
      } else if (!mergedAny) {
        // If no new recipes were added from attempted seeds, allow one more click to continue.
        setHasMoreApiResults(true);
      }
    } catch {
      setError("Could not load more recipes right now. Please try again.");
    } finally {
      setIsLoadingMore(false);
    }
  };

  const calorieMatches = (recipe) => {
    const calories = getRecipeCalories(recipe);
    const min = minCalories === "" ? null : Number(minCalories);
    const max = maxCalories === "" ? null : Number(maxCalories);

    if (Number.isFinite(min) && calories < min) return false;
    if (Number.isFinite(max) && calories > max) return false;
    return true;
  };

  const visibleRecipes = recipes.filter(calorieMatches);
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-10">
      <div className="py-5 text-center text-3xl font-semibold font-mono">
        Deliciously Easy Meals for Busy Lives
      </div>

      {/* Search bar + Liked Link */}
      <div className="max-w-5xl mx-auto px-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search recipes by name (e.g. pasta, chicken curry…)"
              className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-5 pr-12 text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  handleCategoryChange("all");
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            )}
          </div>
          <Link
            href="/liked"
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold shadow-md hover:opacity-95"
          >
            Liked Recipes
          </Link>
        </div>
      </div>

      {/* Category pills */}
      {categories.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleCategoryChange("all")}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors ${
                selectedCategory === "all"
                  ? "bg-purple-600 text-white border-purple-600"
                  : "bg-white text-gray-700 border-gray-300 hover:border-purple-400"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.name)}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors ${
                  selectedCategory === cat.name
                    ? "bg-purple-600 text-white border-purple-600"
                    : "bg-white text-gray-700 border-gray-300 hover:border-purple-400"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 mb-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[160px] flex-1">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Min Calories
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 200"
                value={minCalories}
                onChange={(e) => setMinCalories(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="min-w-[160px] flex-1">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Max Calories
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 600"
                value={maxCalories}
                onChange={(e) => setMaxCalories(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <button
              onClick={() => {
                setMinCalories("");
                setMaxCalories("");
              }}
              className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Clear Calorie Filter
            </button>
          </div>
        </div>
      </div>

      {/* Recipe Count Badge */}
      <div className="max-w-5xl mx-auto px-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-purple-600">
              {visibleRecipes.length}
            </span>{" "}
            {visibleRecipes.length === 1 ? "recipe found" : "recipes found"}
            {searchQuery && (
              <span className="ml-2 text-gray-500">
                for &quot;{searchQuery}&quot;
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="max-w-5xl mx-auto px-4 mb-4">
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">
            {error}
          </div>
        </div>
      )}

      <div className="pt-5 flex flex-col gap-10 items-center">
        {isLoading || isInitialLoad ? (
          <RecipeListSkeleton count={3} />
        ) : (
          <>
            {visibleRecipes.map((recipe, index) => (
              <motion.div
                key={recipe.id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: index * 0.1,
                  type: "spring",
                }}
                whileHover={{
                  scale: 1.02,
                  boxShadow: "0 12px 24px 0 rgba(128,0,128,0.2)",
                }}
                className="flex flex-col md:flex-row bg-white rounded-3xl shadow-xl overflow-hidden w-full max-w-5xl transition-all duration-300 hover:shadow-purple-300 group cursor-pointer"
              >
                {/* Image Container with Fixed Aspect Ratio */}
                <div className="w-full md:w-2/5 relative overflow-hidden h-60 md:h-auto rounded-t-3xl md:rounded-t-none md:rounded-l-3xl bg-gray-200">
                  {!imagesLoaded.has(recipe.id) && (
                    <div className="absolute inset-0 bg-gray-200 animate-pulse"></div>
                  )}
                  <img
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-300 group-hover:scale-110 ${
                      imagesLoaded.has(recipe.id) ? "opacity-100" : "opacity-0"
                    }`}
                    src={recipe.image}
                    alt={recipe.name}
                    loading="lazy"
                    onLoad={() =>
                      setImagesLoaded((prev) => new Set([...prev, recipe.id]))
                    }
                  />
                </div>

                {/* Content Area */}
                <div className="flex-grow p-6 md:p-8 flex flex-col justify-center md:w-3/5">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                      {recipe.name}
                    </h4>
                    <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          recipe.category === "Vegetarian"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {recipe.category === "Vegetarian"
                          ? "🥬 Veg"
                          : "🍖 Non-Veg"}
                      </span>
                      {recipe.mealCategory && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          {recipe.mealCategory}
                        </span>
                      )}
                    </div>
                  </div>
                  {recipe.instructions && (
                    <p className="text-gray-700 mb-6 text-base md:text-lg opacity-95 line-clamp-3">
                      {recipe.instructions}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-3 mb-5 text-sm text-gray-600">
                    {recipe.area && <span>🌍 {recipe.area}</span>}
                    <span>👥 Serves: {recipe.servings || 4}</span>
                    {getRecipeCalories(recipe) > 0 && (
                      <span>🔥 ~{getRecipeCalories(recipe)} kcal</span>
                    )}
                  </div>
                  <Link href={`/ingredients/${recipe.id}`} passHref>
                    <motion.button
                      whileHover={{
                        scale: 1.05,
                        boxShadow: "0 4px 16px 0 rgba(236,72,153,0.3)",
                      }}
                      whileTap={{ scale: 0.98 }}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold text-md md:text-lg shadow-md hover:opacity-95 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:ring-offset-2"
                    >
                      <span>View Recipe</span>
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M17 8l4 4m0 0l-4 4m4-4H3"
                        />
                      </svg>
                    </motion.button>
                  </Link>
                </div>
              </motion.div>
            ))}
            {visibleRecipes.length === 0 && !isLoading && (
              <div className="max-w-md mx-auto text-center py-12 px-4">
                <div className="mb-6">
                  <svg
                    className="mx-auto h-24 w-24 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  No recipes found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try a different search term or browse by category above.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    handleCategoryChange("all");
                    setMinCalories("");
                    setMaxCalories("");
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold hover:opacity-90 transition-opacity"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {recipes.length > 0 &&
              selectedCategory === "all" &&
              !searchQuery && (
                <div className="w-full max-w-5xl flex justify-center pb-6">
                  <button
                    onClick={handleLoadMoreRecipes}
                    disabled={!hasMoreApiResults || isLoadingMore}
                    className={`px-8 py-3 rounded-full font-semibold transition-opacity ${
                      hasMoreApiResults && !isLoadingMore
                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:opacity-90"
                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    {isLoadingMore
                      ? "Loading more..."
                      : hasMoreApiResults
                        ? "Load More Recipes"
                        : "No More Recipes"}
                  </button>
                </div>
              )}
          </>
        )}
      </div>
    </div>
  );
};

export default Recipe;
