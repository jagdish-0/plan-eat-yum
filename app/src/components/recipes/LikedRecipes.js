"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  getRecipeById,
  getSavedRecipesForCurrentUser,
  toggleSavedRecipe,
} from "@/lib/api";

const LikedRecipes = () => {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [likedIds, setLikedIds] = useState([]);
  const [likedRecipes, setLikedRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setLikedIds([]);
      setLikedRecipes([]);
      setError("");
      return;
    }

    let isMounted = true;

    const loadSavedRecipes = async () => {
      setLoading(true);
      setError("");

      try {
        const saved = await getSavedRecipesForCurrentUser(user);
        const savedIds = saved.map((value) => String(value));
        const resolvedRecipes = await Promise.all(
          savedIds.map(async (mealId) => {
            try {
              return await getRecipeById(mealId);
            } catch {
              return null;
            }
          }),
        );

        if (isMounted) {
          setLikedIds(savedIds);
          setLikedRecipes(resolvedRecipes.filter(Boolean));
        }
      } catch {
        if (isMounted) {
          setError("Unable to load your saved recipes right now.");
          setLikedIds([]);
          setLikedRecipes([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSavedRecipes();
    return () => {
      isMounted = false;
    };
  }, [user, user?.id, isAuthenticated]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleSavedRecipesCleared = () => setLikedIds([]);
    window.addEventListener("savedRecipesCleared", handleSavedRecipesCleared);
    return () => {
      window.removeEventListener("savedRecipesCleared", handleSavedRecipesCleared);
    };
  }, []);

  const handleToggleSaved = async (mealId) => {
    if (!isAuthenticated || !user?.id) {
      window.dispatchEvent(new CustomEvent("openLoginModal"));
      addToast("Please log in to save recipes.", "warning");
      return;
    }

    const isCurrentlySaved = likedIds.includes(String(mealId));
    const previousIds = [...likedIds];
    setLikedIds((current) =>
      isCurrentlySaved
        ? current.filter((id) => id !== String(mealId))
        : [...new Set([...current, String(mealId)])],
    );

    try {
      const updatedIds = await toggleSavedRecipe(user, mealId, !isCurrentlySaved);
      setLikedIds(updatedIds.map((value) => String(value)));
      if (isCurrentlySaved) {
        setLikedRecipes((current) =>
          current.filter((recipe) => String(recipe.id) !== String(mealId)),
        );
      }
    } catch (error) {
      setLikedIds(previousIds);
      addToast(error?.message || "Could not update saved recipes.", "error");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-600">
        Checking your account...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Your saved recipes</h1>
        <p className="text-gray-600 mb-6">Sign in to see recipes saved to your account.</p>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("openLoginModal"))}
          className="px-6 py-3 rounded-full bg-purple-600 text-white font-semibold hover:bg-purple-700"
        >
          Sign in
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-600">
        Loading your saved recipes...
      </div>
    );
  }

  if (!loading && likedRecipes.length === 0 && !error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <div className="text-3xl font-bold text-gray-800 mb-2">
          No saved recipes yet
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
        <div className="flex items-center justify-between gap-3 mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Saved Recipes</h1>
          <span className="text-sm text-gray-500">{likedRecipes.length} saved</span>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {error}
          </div>
        )}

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
                  <button
                    type="button"
                    onClick={() => handleToggleSaved(recipe.id)}
                    className="text-red-500 hover:text-red-600"
                    aria-label={`Remove ${recipe.name} from saved recipes`}
                  >
                    ♥
                  </button>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                  {recipe.instructions}
                </p>
                {recipe.calories && (
                  <div className="text-xs text-gray-500 mb-3">
                    🔥 {recipe.calories} kcal per serving
                  </div>
                )}
                <div className="flex gap-3">
                  <Link
                    href={`/cook/${recipe.id}`}
                    className="inline-block px-4 py-2 rounded-full bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700"
                  >
                    View Recipe
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleSaved(recipe.id)}
                    className="px-4 py-2 rounded-full border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LikedRecipes;

