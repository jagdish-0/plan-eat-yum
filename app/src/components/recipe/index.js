"use client";
import React, { useState, useEffect } from "react";
import recipes from "../recipes";
import Link from "next/link";
import { FaUtensils } from "react-icons/fa";
import { motion } from "framer-motion";
import FancySelect from "@/components/ui/FancySelect";
import { initialProducts } from "@/app/grocery/page";
import { RecipeListSkeleton } from "@/components/ui/LoadingSkeleton";

const Recipe = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [ingredientQuery, setIngredientQuery] = useState("");
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [imagesLoaded, setImagesLoaded] = useState(new Set());

  useEffect(() => {
    // Simulate initial load
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  // Helpers to normalize ingredient text so suggestions and matching align with your data
  const normalize = (text) => {
    if (!text) return "";
    const lower = String(text).toLowerCase();
    const noParen = lower.replace(/\([^)]*\)/g, " ");
    const noPunct = noParen.replace(/[^a-z\s]/g, " ");
    const tokens = noPunct
      .split(/\s+/)
      .filter(Boolean)
      .filter(
        (t) =>
          ![
            "teaspoon",
            "teaspoons",
            "tablespoon",
            "tablespoons",
            "tsp",
            "tbsp",
            "cup",
            "cups",
            "gram",
            "grams",
            "kg",
            "ml",
            "liter",
            "litre",
            "pinch",
            "dash",
            "clove",
            "cloves",
            "slice",
            "slices",
            "inch",
            "inches",
            "large",
            "medium",
            "small",
            "chopped",
            "minced",
            "grated",
            "ground",
            "powder",
            "fresh",
            "optional",
            "to",
            "taste",
            "and",
            "of",
            "for",
            "the",
          ].includes(t)
      );
    // Keep a compact phrase of up to 3 tokens to capture "coriander leaves", "cumin seeds"
    return tokens.slice(0, 3).join(" ").trim();
  };

  const titleCase = (text) =>
    String(text)
      .toLowerCase()
      .split(" ")
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
      .join(" ");

  // Build ingredient suggestions ONLY from grocery products (to avoid recipe names appearing)
  const productNames = initialProducts.map((p) => p.name);
  const allIngredientOptions = productNames
    .map((n) => {
      const normalized = normalize(n);
      return normalized && normalized.length >= 3
        ? { value: normalized, label: n }
        : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.label.localeCompare(b.label));

  const suggestions = allIngredientOptions.filter((opt) =>
    opt.label.toLowerCase().includes(ingredientQuery.toLowerCase())
  );

  const addIngredient = (raw) => {
    const name = normalize(raw);
    if (!name) return;
    setSelectedIngredients((prev) =>
      prev.includes(name) ? prev : [...prev, name]
    );
    setIngredientQuery("");
  };

  const removeIngredient = (name) => {
    setSelectedIngredients((prev) => prev.filter((n) => n !== name));
  };

  const matchesSelectedIngredients = (recipe) => {
    if (selectedIngredients.length === 0) return true;
    const normalizedLines = (recipe.ingredients || []).map((line) =>
      normalize(line)
    );
    return selectedIngredients.every((sel) =>
      normalizedLines.some((ing) => ing.includes(sel) || sel.includes(ing))
    );
  };

  const filteredRecipes = recipes.filter((recipe) => {
    const categoryOk =
      selectedCategory === "all" || recipe.category === selectedCategory;
    return categoryOk && matchesSelectedIngredients(recipe);
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-10">
      <div className="py-5 text-center text-3xl font-semibold font-mono">
        Deliciously Easy Meals for Busy Lives
      </div>

      {/* Category Filter (left) + Liked Link (right) */}
      <div className="mb-8">
        <div className="max-w-5xl mx-auto px-4 flex items-end justify-between gap-4">
          <FancySelect
            label="Filter by Diet Type"
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={[
              { value: "all", label: "All Recipes" },
              { value: "Vegetarian", label: "Vegetarian" },
              { value: "Non-Vegetarian", label: "Non-Vegetarian" },
            ]}
          />
          <Link
            href="/liked"
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold shadow-md hover:opacity-95"
          >
            Liked Recipes
          </Link>
        </div>
      </div>

      {/* Ingredient Multi-Select */}
      <div className="max-w-5xl mx-auto px-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-4 md:p-5 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:gap-4">
            <div className="flex-1">
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                Filter by Ingredients
              </div>
              <div className="relative">
                <input
                  value={ingredientQuery}
                  onChange={(e) => setIngredientQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addIngredient(ingredientQuery.trim());
                    }
                  }}
                  placeholder="Type an ingredient (e.g., onion) and press Enter"
                  className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-3 text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
                {ingredientQuery && suggestions.length > 0 && (
                  <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl max-h-64 overflow-auto">
                    <ul className="py-1">
                      {suggestions.slice(0, 10).map((opt) => (
                        <li key={opt.value}>
                          <button
                            type="button"
                            onClick={() => addIngredient(opt.value)}
                            className="w-full text-left px-3 py-2 hover:bg-purple-50 text-gray-800"
                          >
                            {opt.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3 md:mt-0">
              <button
                type="button"
                onClick={() => {
                  setSelectedIngredients([]);
                  setIngredientQuery("");
                }}
                className="px-4 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Clear Ingredients
              </button>
            </div>
          </div>

          {selectedIngredients.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {selectedIngredients.map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200"
                >
                  {titleCase(name)}
                  <button
                    type="button"
                    onClick={() => removeIngredient(name)}
                    className="text-purple-600 hover:text-purple-800"
                    aria-label={`Remove ${name}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recipe Count Badge */}
      <div className="max-w-5xl mx-auto px-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-purple-600">
              {filteredRecipes.length}
            </span>{" "}
            {filteredRecipes.length === 1 ? "recipe found" : "recipes found"}
            {selectedIngredients.length > 0 && (
              <span className="ml-2 text-gray-500">
                with {selectedIngredients.length}{" "}
                {selectedIngredients.length === 1
                  ? "ingredient"
                  : "ingredients"}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="pt-5 flex flex-col gap-10 items-center">
        {isLoading ? (
          <RecipeListSkeleton count={3} />
        ) : (
          <>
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
                  <p className="text-gray-700 mb-6 text-base md:text-lg opacity-95 line-clamp-3">
                    {recipe.instructions}
                  </p>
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
            {filteredRecipes.length === 0 && (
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
                  {selectedIngredients.length > 0
                    ? "Try adjusting your ingredient filters or search for different ingredients."
                    : "Try adjusting your filters or browse all recipes."}
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory("all");
                    setSelectedIngredients([]);
                    setIngredientQuery("");
                  }}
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

export default Recipe;
