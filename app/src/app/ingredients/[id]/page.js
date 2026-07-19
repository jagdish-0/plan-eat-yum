"use client";

import Ingredients from "@/components/ingredients";
import React, { useState, useEffect } from "react";
import { initialProducts } from "@/app/grocery/page";
import RecipeViewTracker from "@/components/tracking/RecipeViewTracker";
import { getRecipeById } from "@/lib/api";

export default function IngredientsPage({ params: { id } }) {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getRecipeById(id)
      .then((r) => {
        setRecipe(r);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load recipe. Make sure the backend is running.");
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin" />
          <p className="text-gray-600 font-medium">Loading recipe…</p>
        </div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 font-semibold text-xl mb-2">
            {error || "Recipe not found"}
          </p>
          <a href="/recipe" className="text-purple-600 hover:underline text-sm">
            ← Back to recipes
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <RecipeViewTracker id={recipe.id} />
      <Ingredients recipe={recipe} initialProducts={initialProducts} />
    </>
  );
}
