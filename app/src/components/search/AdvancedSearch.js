"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { RecipeListSkeleton } from "@/components/ui/LoadingSkeleton";
import { useSearchParams } from "next/navigation";
import { searchRecipes, getCategories, getRecipesByCategory } from "@/lib/api";

const API_LOAD_SEEDS = [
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

const AdvancedSearch = () => {
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");

  // Get query from URL params
  useEffect(() => {
    const query = searchParams.get("q");
    if (query) {
      setSearchQuery(query);
    }
  }, [searchParams]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMoreResults, setHasMoreResults] = useState(false);
  const [loadSeedIndex, setLoadSeedIndex] = useState(0);
  const [error, setError] = useState(null);
  const debounceTimer = useRef(null);

  // Load categories once
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  // Trigger search when URL query param is set on mount
  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      runSearch(q);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runSearch = async (q) => {
    if (!q.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const results = await searchRecipes(q);
      setRecipes(results);
      setSelectedCategory("all");
      setLoadSeedIndex(0);
      setHasMoreResults(true);
    } catch {
      setError("Search failed. Check that the backend is running.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    clearTimeout(debounceTimer.current);
    if (!q.trim()) {
      setRecipes([]);
      return;
    }
    debounceTimer.current = setTimeout(() => runSearch(q), 500);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    clearTimeout(debounceTimer.current);
    runSearch(searchQuery);
  };

  const handleCategoryChange = async (cat) => {
    setSelectedCategory(cat);
    setSearchQuery("");
    if (cat === "all") {
      setRecipes([]);
      setHasMoreResults(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const results = await getRecipesByCategory(cat);
      setRecipes(results);
      setLoadSeedIndex(0);
      setHasMoreResults(true);
    } catch {
      setError("Failed to load category recipes.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setRecipes([]);
    setHasMoreResults(false);
    setLoadSeedIndex(0);
    setError(null);
  };

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMoreResults) return;

    setIsLoadingMore(true);
    setError(null);

    try {
      let mergedAny = false;
      let nextSeedIndex = loadSeedIndex;

      if (searchQuery.trim()) {
        const suffix = API_LOAD_SEEDS[nextSeedIndex % API_LOAD_SEEDS.length];
        const batch = await searchRecipes(`${searchQuery} ${suffix}`.trim());
        setRecipes((prev) => {
          const merged = mergeUniqueById(prev, batch);
          if (merged.length > prev.length) mergedAny = true;
          return merged;
        });
        nextSeedIndex += 1;
      } else if (selectedCategory !== "all") {
        // The category endpoint is static; re-fetch and merge for consistency.
        const batch = await getRecipesByCategory(selectedCategory);
        setRecipes((prev) => {
          const merged = mergeUniqueById(prev, batch);
          if (merged.length > prev.length) mergedAny = true;
          return merged;
        });
        nextSeedIndex += 1;
      }

      setLoadSeedIndex(nextSeedIndex);

      if (!mergedAny && nextSeedIndex >= API_LOAD_SEEDS.length) {
        setHasMoreResults(false);
      }
    } catch {
      setError("Could not load more recipes right now. Please try again.");
    } finally {
      setIsLoadingMore(false);
    }
  };

  const hasActiveFilters = searchQuery || selectedCategory !== "all";

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Advanced Recipe Search
          </h1>
          <p className="text-gray-600">
            Find the perfect recipe with our powerful search filters
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          {/* Text Search */}
          <form onSubmit={handleSearchSubmit} className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Search Recipes
            </label>
            <div className="flex gap-3">
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search by name (e.g. pasta, chicken curry, biryani…)"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity"
              >
                Search
              </button>
            </div>
          </form>
          {/* Category pills */}
          {categories.length > 0 && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                Browse by Category
              </label>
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

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <div className="mt-4">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Results Count */}
        {(recipes.length > 0 || isLoading) && (
          <div className="mb-4">
            <div className="text-sm text-gray-600">
              <span className="font-semibold text-purple-600">
                {recipes.length}
              </span>{" "}
              {recipes.length === 1 ? "recipe found" : "recipes found"}
            </div>
          </div>
        )}

        {/* Recipe Results */}
        {isLoading ? (
          <RecipeListSkeleton count={3} />
        ) : (
          <>
            {recipes.length > 0 ? (
              <div className="flex flex-col gap-10">
                {recipes.map((recipe, index) => (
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
                    className="flex flex-col md:flex-row bg-white rounded-3xl shadow-xl overflow-hidden w-full transition-all duration-300 hover:shadow-purple-300 group"
                  >
                    <div className="w-full md:w-2/5 relative overflow-hidden h-60 md:h-auto rounded-t-3xl md:rounded-t-none md:rounded-l-3xl bg-gray-200">
                      <img
                        src={recipe.image}
                        alt={recipe.name}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                      />
                    </div>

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
                            {recipe.category === "Vegetarian" ? "🥬 Veg" : "🍖 Non-Veg"}
                          </span>
                          {recipe.mealCategory && (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                              {recipe.mealCategory}
                            </span>
                          )}
                        </div>
                      </div>
                      {recipe.instructions && (
                        <p className="text-gray-700 mb-4 text-base md:text-lg opacity-95 line-clamp-3">
                          {recipe.instructions}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-4 mb-4 text-sm text-gray-600">
                        {recipe.area && <span>🌍 {recipe.area}</span>}
                        <span>👥 Serves: {recipe.servings || 4}</span>
                        {recipe.calories > 0 && (
                          <span>🔥 ~{recipe.calories} kcal</span>
                        )}
                       </div>
                      <Link href={`/ingredients/${recipe.id}`} passHref>
                        <motion.button
                          whileHover={{
                            scale: 1.05,
                            boxShadow: "0 4px 16px 0 rgba(236,72,153,0.3)",
                          }}
                          whileTap={{ scale: 0.98 }}
                          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold text-md md:text-lg shadow-md hover:opacity-95 transition-all duration-300"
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
                {(searchQuery.trim() || selectedCategory !== "all") && (
                  <div className="flex justify-center pb-2">
                    <button
                      onClick={handleLoadMore}
                      disabled={isLoadingMore || !hasMoreResults}
                      className={`px-8 py-3 rounded-full font-semibold transition-opacity ${
                        hasMoreResults && !isLoadingMore
                          ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:opacity-90"
                          : "bg-gray-200 text-gray-500 cursor-not-allowed"
                      }`}
                    >
                      {isLoadingMore
                        ? "Loading more..."
                        : hasMoreResults
                          ? "Load More Recipes"
                          : "No More Recipes"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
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
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {hasActiveFilters ? "No recipes found" : "Search for a Recipe"}
                </h3>
                <p className="text-gray-600 mb-6">
                  {hasActiveFilters
                    ? "Try a different search term or browse by category."
                    : "Type a recipe name above or click a category to get started."}
                </p>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold hover:opacity-90 transition-opacity"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdvancedSearch;
