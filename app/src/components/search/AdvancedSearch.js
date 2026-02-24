"use client";
import React, { useState, useMemo, useEffect } from "react";
import recipes from "../recipes";
import Link from "next/link";
import { motion } from "framer-motion";
import FancySelect from "@/components/ui/FancySelect";
import { RecipeListSkeleton } from "@/components/ui/LoadingSkeleton";
import { useSearchParams } from "next/navigation";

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
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [maxPrepTime, setMaxPrepTime] = useState("");
  const [maxCookTime, setMaxCookTime] = useState("");
  const [maxCost, setMaxCost] = useState("");
  const [minServings, setMinServings] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Extract unique difficulties from recipes
  const difficulties = useMemo(() => {
    const unique = [
      ...new Set(recipes.map((r) => r.difficulty).filter(Boolean)),
    ];
    return unique.sort();
  }, []);

  // Parse time string (e.g., "15 minutes" -> 15)
  const parseTime = (timeStr) => {
    if (!timeStr) return Infinity;
    const match = timeStr.match(/(\d+)/);
    return match ? parseInt(match[1]) : Infinity;
  };

  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      // Text search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = recipe.name.toLowerCase().includes(query);
        const matchesInstructions = recipe.instructions
          ?.toLowerCase()
          .includes(query);
        const matchesIngredients = recipe.ingredients?.some((ing) =>
          ing.toLowerCase().includes(query)
        );
        if (!matchesName && !matchesInstructions && !matchesIngredients) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory !== "all" && recipe.category !== selectedCategory) {
        return false;
      }

      // Difficulty filter
      if (
        selectedDifficulty !== "all" &&
        recipe.difficulty !== selectedDifficulty
      ) {
        return false;
      }

      // Prep time filter
      if (maxPrepTime) {
        const prepTime = parseTime(recipe.prepTime);
        if (prepTime > parseInt(maxPrepTime)) {
          return false;
        }
      }

      // Cook time filter
      if (maxCookTime) {
        const cookTime = parseTime(recipe.cookTime);
        if (cookTime > parseInt(maxCookTime)) {
          return false;
        }
      }

      // Cost filter
      if (maxCost && recipe.estimatedCost) {
        if (recipe.estimatedCost > parseInt(maxCost)) {
          return false;
        }
      }

      // Servings filter
      if (minServings && recipe.servings) {
        if (recipe.servings < parseInt(minServings)) {
          return false;
        }
      }

      return true;
    });
  }, [
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    maxPrepTime,
    maxCookTime,
    maxCost,
    minServings,
  ]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedDifficulty("all");
    setMaxPrepTime("");
    setMaxCookTime("");
    setMaxCost("");
    setMinServings("");
  };

  const hasActiveFilters =
    searchQuery ||
    selectedCategory !== "all" ||
    selectedDifficulty !== "all" ||
    maxPrepTime ||
    maxCookTime ||
    maxCost ||
    minServings;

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
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Search Recipes
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, ingredients, or description..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          {/* Filter Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <FancySelect
              label="Diet Type"
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={[
                { value: "all", label: "All Types" },
                { value: "Vegetarian", label: "Vegetarian" },
                { value: "Non-Vegetarian", label: "Non-Vegetarian" },
              ]}
            />

            <FancySelect
              label="Difficulty"
              value={selectedDifficulty}
              onChange={setSelectedDifficulty}
              options={[
                { value: "all", label: "All Levels" },
                ...difficulties.map((d) => ({ value: d, label: d })),
              ]}
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                Max Prep Time (minutes)
              </label>
              <input
                type="number"
                value={maxPrepTime}
                onChange={(e) => setMaxPrepTime(e.target.value)}
                placeholder="e.g., 30"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                Max Cook Time (minutes)
              </label>
              <input
                type="number"
                value={maxCookTime}
                onChange={(e) => setMaxCookTime(e.target.value)}
                placeholder="e.g., 60"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                Max Cost (₹)
              </label>
              <input
                type="number"
                value={maxCost}
                onChange={(e) => setMaxCost(e.target.value)}
                placeholder="e.g., 200"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                Min Servings
              </label>
              <input
                type="number"
                value={minServings}
                onChange={(e) => setMinServings(e.target.value)}
                placeholder="e.g., 4"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-purple-600">
              {filteredRecipes.length}
            </span>{" "}
            {filteredRecipes.length === 1 ? "recipe found" : "recipes found"}
          </div>
        </div>

        {/* Recipe Results */}
        {isLoading ? (
          <RecipeListSkeleton count={3} />
        ) : (
          <>
            {filteredRecipes.length > 0 ? (
              <div className="flex flex-col gap-10">
                {filteredRecipes.map((recipe, index) => (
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
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            recipe.category === "Vegetarian"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {recipe.category === "Vegetarian"
                            ? "🥬 Veg"
                            : "🍖 Non-Veg"}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-4 text-base md:text-lg opacity-95 line-clamp-3">
                        {recipe.instructions}
                      </p>
                      <div className="flex flex-wrap gap-4 mb-4 text-sm text-gray-600">
                        {recipe.prepTime && (
                          <span>⏱️ Prep: {recipe.prepTime}</span>
                        )}
                        {recipe.cookTime && (
                          <span>🔥 Cook: {recipe.cookTime}</span>
                        )}
                        {recipe.servings && (
                          <span>👥 Serves: {recipe.servings}</span>
                        )}
                        {recipe.difficulty && (
                          <span>📊 {recipe.difficulty}</span>
                        )}
                        {recipe.estimatedCost && (
                          <span>💰 ₹{recipe.estimatedCost}</span>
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
                  No recipes found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your search criteria or filters.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold hover:opacity-90 transition-opacity"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdvancedSearch;
