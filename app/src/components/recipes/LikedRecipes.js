"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import recipes from "../recipes";

const LikedRecipes = () => {
  const [likedIds, setLikedIds] = useState([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = JSON.parse(localStorage.getItem("likedRecipes") || "[]");
        setLikedIds(Array.isArray(saved) ? saved : []);
      } catch {
        setLikedIds([]);
      }
    }
  }, []);

  const likedRecipes = useMemo(() => {
    if (!likedIds || likedIds.length === 0) return [];
    const idSet = new Set(likedIds.map((v) => v.toString()));
    return recipes.filter((r) => idSet.has(r.id.toString()));
  }, [likedIds]);

  if (likedRecipes.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <div className="text-3xl font-bold text-gray-800 mb-2">
          No liked recipes yet
        </div>
        <div className="text-gray-600 mb-6">
          Tap the heart on any recipe to save it here.
        </div>
        <Link
          href="/recipe"
          className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold shadow-md hover:opacity-95"
        >
          Browse Recipes
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-10">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Liked Recipes</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {likedRecipes.map((recipe) => (
            <div
              key={recipe.id}
              className="bg-white rounded-2xl shadow-md overflow-hidden"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={recipe.image}
                  alt={recipe.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {recipe.name}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      recipe.category === "Vegetarian"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {recipe.category === "Vegetarian" ? "Veg" : "Non-Veg"}
                  </span>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                  {recipe.instructions}
                </p>
                {recipe.calories && (
                  <div className="text-xs text-gray-500 mb-3">
                    🔥 {recipe.calories} kcal per serving
                  </div>
                )}
                <Link
                  href={`/ingredients/${recipe.id}`}
                  className="inline-block px-4 py-2 rounded-full bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700"
                >
                  View Recipe
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LikedRecipes;
