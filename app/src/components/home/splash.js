"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { getRecipesByArea, searchRecipes } from "@/lib/api";

export default function Recipe() {
  const [featuredRecipes, setFeaturedRecipes] = useState([]);
  const [mostViewedRecipes, setMostViewedRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadHomeRecipes = async () => {
      let views = {};
      try {
        const raw = window.localStorage.getItem("recipeViews");
        views = raw ? JSON.parse(raw) || {} : {};
      } catch {
        views = {};
      }

      try {
        // Use API-backed data so homepage respects veg-first and non-veg filtering rules.
        let apiRecipes = await getRecipesByArea("India", 24);
        if (!apiRecipes.length) {
          apiRecipes = await searchRecipes("a");
        }
        if (!isMounted) return;

        const sorted = [...apiRecipes].sort((a, b) => {
          const av = views[a.id] || 0;
          const bv = views[b.id] || 0;
          if (bv !== av) return bv - av;
          return String(a.id).localeCompare(String(b.id));
        });

        setFeaturedRecipes(sorted.slice(0, 4));
        setMostViewedRecipes(sorted.slice(0, 7));
      } catch {
        if (!isMounted) return;
        setLoadError("Could not load recipes right now. Please refresh.");
        setFeaturedRecipes([]);
        setMostViewedRecipes([]);
      } finally {
        if (!isMounted) return;
        setIsLoading(false);
      }
    };

    if (typeof window !== "undefined") {
      loadHomeRecipes();
    }

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Featured Recipes Section */}
        <div className="mb-16">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-800 relative">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
              Featured Recipes
            </span>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"></div>
          </h2>

          {/* Using flexbox for centering the grid container, and ensuring grid items are centered */}
          <div className="flex justify-center">
            {isLoading ? (
              <div className="w-full py-10 text-center text-gray-500">Loading recipes...</div>
            ) : loadError ? (
              <div className="w-full py-10 text-center text-red-600">{loadError}</div>
            ) : featuredRecipes.length === 0 ? (
              <div className="w-full py-10 text-center text-gray-500">
                No recipes available right now.
              </div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 justify-items-center items-stretch max-w-7xl w-full">
              {featuredRecipes.map((recipe, index) => (
                <Link
                  href={`/ingredients/${recipe.id}`}
                  key={index}
                  className="w-full flex justify-center"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    className="group relative flex w-full max-w-xs min-h-[340px] flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white/90 shadow-lg backdrop-blur-sm transition-all duration-300 hover:shadow-2xl"
                  >
                    <div className="relative h-60 w-full overflow-hidden bg-slate-100/90">
                      <img
                        src={recipe.image}
                        alt={recipe.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex flex-1 flex-col px-6 pb-5 pt-3 bg-gradient-to-t from-white via-white to-white/80">
                      <div className="space-y-1">
                        <h3 className="truncate text-lg font-semibold text-gray-900">
                          {recipe.name}
                        </h3>
                        <p className="text-sm text-gray-500 line-clamp-2">
                          {recipe.instructions}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          {recipe.prepTime ? (
                            <span className="rounded-full bg-gray-100 px-2.5 py-1 font-semibold text-gray-700">
                              Prep {recipe.prepTime}
                            </span>
                          ) : null}
                          {typeof recipe.servings === "number" ? (
                            <span className="rounded-full bg-gray-100 px-2.5 py-1 font-semibold text-gray-700">
                              Serves {recipe.servings}
                            </span>
                          ) : null}
                          {recipe.calories ? (
                            <span className="rounded-full bg-gray-100 px-2.5 py-1 font-semibold text-gray-700">
                              {recipe.calories} kcal
                            </span>
                          ) : null}
                        </div>

                        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-100/80 px-4 py-1.5 text-xs font-semibold text-gray-900 shadow-sm">
                          View
                          <span className="text-sm leading-none">+</span>
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
            )}
          </div>
        </div>

        {/* Most Viewed Recipes Section */}
        <div>
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-800 relative">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
              Most Viewed Recipes
            </span>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"></div>
          </h2>

          <div className="space-y-10">
            {!isLoading && !loadError && mostViewedRecipes.length === 0 && (
              <div className="w-full py-6 text-center text-gray-500">
                No viewed recipes yet. Browse recipes to start seeing recommendations.
              </div>
            )}
            {mostViewedRecipes.map((recipe, index) => (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: index * 0.12,
                  type: "spring",
                }}
                whileHover={{ y: -4 }}
                className="group mx-auto flex max-w-md min-h-[260px] flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white/80 shadow-xl backdrop-blur-md transition-all duration-300 hover:shadow-2xl md:max-w-3xl md:flex-row text-center md:text-left"
                key={recipe.id}
              >
                <div className="relative h-56 w-full overflow-hidden bg-slate-100 md:h-64 md:w-5/12">
                  <img
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    src={recipe.image}
                    alt={recipe.name}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-transparent md:bg-gradient-to-r md:from-black/25 md:via-black/0 md:to-transparent" />
                </div>
                <div className="flex flex-1 flex-col justify-center p-5 sm:p-7">
                  <div className="space-y-2">
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                      {recipe.name}
                    </h3>
                    <p className="text-gray-700/90 line-clamp-3 text-base">
                      {recipe.instructions}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs">
                      {recipe.category ? (
                        <span className="rounded-full bg-gray-100 px-3 py-1 font-semibold text-gray-700">
                          {recipe.category}
                        </span>
                      ) : null}
                      {recipe.difficulty ? (
                        <span className="rounded-full bg-gray-100 px-3 py-1 font-semibold text-gray-700">
                          {recipe.difficulty}
                        </span>
                      ) : null}
                      {recipe.prepTime ? (
                        <span className="rounded-full bg-gray-100 px-3 py-1 font-semibold text-gray-700">
                          Prep {recipe.prepTime}
                        </span>
                      ) : null}
                      {recipe.calories ? (
                        <span className="rounded-full bg-gray-100 px-3 py-1 font-semibold text-gray-700">
                          🔥 {recipe.calories} kcal
                        </span>
                      ) : null}
                    </div>

                    <Link
                      href={`/ingredients/${recipe.id}`}
                      className="w-full sm:w-auto"
                    >
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-colors duration-200 hover:bg-gray-800"
                      >
                        <span>View Recipe</span>
                        <span className="text-base leading-none">+</span>
                      </motion.button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
