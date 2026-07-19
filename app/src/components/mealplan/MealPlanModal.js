"use client";
import React, { useState, useEffect } from "react";
import recipes from "../recipes";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { CloseOutlined } from "@ant-design/icons";
import { createPortal } from "react-dom";
import {
  getDateKey,
  getInitialDailyCalorieGoal,
  getRecommendedRecipes,
  getRecipeCalories,
  getRemainingCaloriesForMealSlot,
  getTotalCaloriesForDate,
} from "./calorieUtils";

const MealPlanModal = ({ onClose }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedMeals, setSelectedMeals] = useState({});
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedMealType, setSelectedMealType] = useState(null);
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [selectedFoodTypeFilter, setSelectedFoodTypeFilter] = useState("all");
  const [selectedDietFilter, setSelectedDietFilter] = useState("all");
  const [isMounted, setIsMounted] = useState(false);
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState(null);

  // Get start of week (Sunday)
  const getStartOfWeek = (date) => {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day;
    return new Date(start.setDate(diff));
  };

  // Generate week days
  const weekStart = getStartOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + i);
    return day;
  });

  const mealTypes = ["Breakfast", "Lunch", "Dinner"];

  // Load saved meals from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("mealPlan");
      if (saved) {
        try {
          setSelectedMeals(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to load meal plan", e);
        }
      }

      setDailyCalorieGoal(getInitialDailyCalorieGoal());
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && dailyCalorieGoal !== null) {
      localStorage.setItem("dailyCalorieGoal", String(dailyCalorieGoal));
    }
  }, [dailyCalorieGoal]);

  // Save meals to localStorage
  const saveMealPlan = (meals) => {
    setSelectedMeals(meals);
    if (typeof window !== "undefined") {
      localStorage.setItem("mealPlan", JSON.stringify(meals));
    }
  };

  const getMealKey = (date, mealType) => {
    return `${getDateKey(date)}-${mealType}`;
  };

  const getMealForDay = (date, mealType) => {
    const key = getMealKey(date, mealType);
    return selectedMeals[key] || null;
  };

  const setMealForDay = (date, mealType, recipe) => {
    const key = getMealKey(date, mealType);
    const newMeals = { ...selectedMeals, [key]: recipe };
    saveMealPlan(newMeals);
  };

  const removeMeal = (date, mealType) => {
    const key = getMealKey(date, mealType);
    const newMeals = { ...selectedMeals };
    delete newMeals[key];
    saveMealPlan(newMeals);
  };

  const openRecipeModal = (date, mealType) => {
    setSelectedDay(date);
    setSelectedMealType(mealType);
    setShowRecipeModal(true);
  };

  const closeRecipeModal = () => {
    setShowRecipeModal(false);
    setSelectedDay(null);
    setSelectedMealType(null);
    setSelectedFoodTypeFilter("all");
    setSelectedDietFilter("all");
  };

  const applyRecipeSelection = (recipe, day, mealType) => {
    if (!recipe || !day || !mealType) return;
    setMealForDay(day, mealType, recipe);
    setDuplicateWarning(null);
    closeRecipeModal();
  };

  const selectRecipe = (recipe) => {
    if (selectedDay && selectedMealType) {
      const duplicateStatus = getRecentDuplicateStatus(recipe, selectedDay);
      if (duplicateStatus.today || duplicateStatus.yesterday) {
        setDuplicateWarning({
          recipe,
          day: selectedDay,
          mealType: selectedMealType,
          duplicateStatus,
        });
        return;
      }
      applyRecipeSelection(recipe, selectedDay, selectedMealType);
    }
  };

  const confirmDuplicateSelection = () => {
    if (!duplicateWarning) return;
    applyRecipeSelection(
      duplicateWarning.recipe,
      duplicateWarning.day,
      duplicateWarning.mealType,
    );
  };

  const navigateWeek = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + direction * 7);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const getDateOnly = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  };

  const getWeekShoppingList = () => {
    const ingredients = new Set();
    const today = getDateOnly(new Date());
    Object.entries(selectedMeals).forEach(([key, recipe]) => {
      const dateStr = key.split("-").slice(0, 3).join("-");
      const recipeDate = new Date(dateStr);
      if (Number.isNaN(recipeDate.getTime())) return;
      if (getDateOnly(recipeDate) < today) return;
      if (recipe && recipe.ingredients) {
        recipe.ingredients.forEach((ing) => ingredients.add(ing));
      }
    });
    return Array.from(ingredients);
  };

  const getRecentDuplicateStatus = (recipe, targetDate) => {
    const status = { today: false, yesterday: false };
    if (!recipe || !targetDate) return status;
    const targetStr = targetDate.toISOString().split("T")[0];
    const yesterday = new Date(targetDate);
    yesterday.setDate(targetDate.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    Object.entries(selectedMeals).forEach(([key, value]) => {
      if (!value) return false;
      const dateStr = key.split("-").slice(0, 3).join("-");
      const sameRecipe =
        recipe.id && value.id
          ? value.id === recipe.id
          : (value.name || "").toLowerCase() ===
            (recipe.name || "").toLowerCase();
      if (!sameRecipe) return false;
      if (dateStr === targetStr) status.today = true;
      if (dateStr === yesterdayStr) status.yesterday = true;
      return false;
    });

    return status;
  };

  const getRecipeTextBlob = (recipe) => {
    const ingredientsText = (recipe.ingredients || []).join(" ");
    const instructionsText = recipe.instructions || "";
    return `${recipe.name || ""} ${ingredientsText} ${instructionsText}`.toLowerCase();
  };

  const matchesDietFilter = (recipe, dietFilter) => {
    if (dietFilter === "all") return true;
    const text = getRecipeTextBlob(recipe);

    if (dietFilter === "high-protein") {
      const proteinKeywords = [
        "chicken",
        "egg",
        "paneer",
        "tofu",
        "lentil",
        "dal",
        "chickpea",
        "beans",
        "fish",
        "mutton",
        "beef",
      ];
      return proteinKeywords.some((keyword) => text.includes(keyword));
    }

    if (dietFilter === "low-carb") {
      const highCarbKeywords = [
        "rice",
        "noodle",
        "bread",
        "potato",
        "sugar",
        "flour",
        "pasta",
      ];
      return !highCarbKeywords.some((keyword) => text.includes(keyword));
    }

    if (dietFilter === "vegan") {
      const nonVeganKeywords = [
        "milk",
        "paneer",
        "cheese",
        "curd",
        "yogurt",
        "butter",
        "ghee",
        "cream",
        "egg",
        "honey",
      ];
      const isVegetarian = recipe.category === "Vegetarian";
      return (
        isVegetarian &&
        !nonVeganKeywords.some((keyword) => text.includes(keyword))
      );
    }

    return true;
  };

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesFoodType =
      selectedFoodTypeFilter === "all" ||
      recipe.category === selectedFoodTypeFilter;
    const matchesDiet = matchesDietFilter(recipe, selectedDietFilter);
    return matchesFoodType && matchesDiet;
  });

  const duplicateMessage = (() => {
    if (!duplicateWarning?.duplicateStatus || !duplicateWarning?.recipe) {
      return "";
    }

    const { today, yesterday } = duplicateWarning.duplicateStatus;
    if (today && yesterday) {
      return `You already added "${duplicateWarning.recipe.name}" for today and yesterday. Do you still want to add it again?`;
    }
    if (yesterday) {
      return `You already added "${duplicateWarning.recipe.name}" in yesterday's meal plan. Do you still want to add it again?`;
    }
    return `You already added "${duplicateWarning.recipe.name}" in today's meal plan. Do you still want to add it again?`;
  })();

  const getDayCalories = (date) => getTotalCaloriesForDate(selectedMeals, date);

  const selectedSlotRemainingCalories =
    selectedDay && selectedMealType
      ? getRemainingCaloriesForMealSlot(
          selectedMeals,
          selectedDay,
          selectedMealType,
          dailyCalorieGoal,
        )
      : null;

  const recommendedRecipes =
    selectedDay && selectedMealType
      ? getRecommendedRecipes({
          recipes: filteredRecipes,
          selectedMeals,
          date: selectedDay,
          mealType: selectedMealType,
          dailyCalorieGoal,
          limit: 4,
        })
      : [];

  const recommendedRecipeIds = new Set(recommendedRecipes.map((r) => r.id));

  // Close modal on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "unset";
      };
    }
  }, []);

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  if (!isMounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      <div
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4 overflow-y-auto"
        onClick={onClose}
        style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] my-4 overflow-hidden flex flex-col"
          style={{ position: "relative" }}
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-purple-600 to-pink-600 text-white">
            <div>
              <h2 className="text-2xl font-bold">Meal Planning Calendar</h2>
              <p className="text-sm opacity-90">Plan your meals for the week</p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <CloseOutlined className="text-xl" />
            </button>
          </div>

          {/* Content */}
          <div
            className="overflow-y-auto flex-1 p-6"
            style={{ maxHeight: "calc(90vh - 120px)" }}
          >
            {/* Week Navigation */}
            <div className="mb-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <button
                  onClick={() => navigateWeek(-1)}
                  className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  ← Previous Week
                </button>
                <div className="text-center flex-1">
                  <h3 className="text-xl font-bold text-gray-900">
                    {weekStart.toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                    })}
                  </h3>
                  <button
                    onClick={goToToday}
                    className="text-sm text-purple-600 hover:text-purple-700 mt-1"
                  >
                    Go to Today
                  </button>
                  <div className="mt-2">
                    <input
                      type="date"
                      value={currentDate.toISOString().split("T")[0]}
                      onChange={(e) => {
                        if (!e.target.value) return;
                        const next = new Date(e.target.value);
                        if (!isNaN(next.getTime())) {
                          setCurrentDate(next);
                        }
                      }}
                      className="text-xs rounded-lg border border-gray-300 px-3 py-1 text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>
                <button
                  onClick={() => navigateWeek(1)}
                  className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  Next Week →
                </button>
              </div>

              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
                <label className="text-sm font-semibold text-gray-700">
                  Daily Calorie Goal
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={800}
                    max={8000}
                    value={dailyCalorieGoal ?? ""}
                    placeholder="e.g. 2000"
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (!raw) {
                        setDailyCalorieGoal(null);
                        return;
                      }
                      const value = Number(raw);
                      if (!Number.isFinite(value)) return;
                      setDailyCalorieGoal(Math.min(8000, value));
                    }}
                    onBlur={() => {
                      if (
                        dailyCalorieGoal !== null &&
                        Number.isFinite(dailyCalorieGoal) &&
                        dailyCalorieGoal > 0 &&
                        dailyCalorieGoal < 800
                      ) {
                        setDailyCalorieGoal(800);
                      }
                    }}
                    className="w-28 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <span className="text-xs text-gray-500">kcal/day</span>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day, dayIndex) => (
                  <div
                    key={dayIndex}
                    className={`border rounded-xl p-2 ${
                      isToday(day)
                        ? "border-purple-500 bg-purple-50"
                        : "border-gray-200 bg-white"
                    }`}
                  >
                    <div className="text-center mb-2">
                      {(() => {
                        const dayCalories = getDayCalories(day);
                        if (dailyCalorieGoal !== null) {
                          const isOverGoal = dayCalories > dailyCalorieGoal;
                          return (
                            <div
                              className={`mb-1 rounded-md px-1 py-0.5 text-[9px] font-semibold ${
                                isOverGoal
                                  ? "bg-red-100 text-red-700"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {dayCalories}/{dailyCalorieGoal} kcal
                            </div>
                          );
                        }
                        if (dayCalories > 0) {
                          return (
                            <div className="mb-1 rounded-md px-1 py-0.5 text-[9px] font-semibold bg-blue-100 text-blue-700">
                              {dayCalories} kcal
                            </div>
                          );
                        }
                        return null;
                      })()}
                      <div className="text-xs text-gray-500 mb-1">
                        {day.toLocaleDateString("en-US", { weekday: "short" })}
                      </div>
                      <div
                        className={`text-base font-bold ${
                          isToday(day) ? "text-purple-600" : "text-gray-900"
                        }`}
                      >
                        {day.getDate()}
                      </div>
                    </div>

                    {/* Meal Types */}
                    <div className="space-y-1">
                      {mealTypes.map((mealType) => {
                        const meal = getMealForDay(day, mealType);
                        return (
                          <div
                            key={mealType}
                            className="relative group"
                            onClick={() => openRecipeModal(day, mealType)}
                          >
                            <div
                              className={`p-1.5 rounded-lg border-2 border-dashed cursor-pointer transition-all text-xs ${
                                meal
                                  ? "border-purple-300 bg-purple-50"
                                  : "border-gray-200 hover:border-purple-300 hover:bg-gray-50"
                              }`}
                            >
                              <div className="text-xs font-semibold text-gray-600 mb-0.5">
                                {mealType.substring(0, 3)}
                              </div>
                              {meal ? (
                                <div className="text-xs text-gray-800 line-clamp-1">
                                  {meal.name}
                                </div>
                              ) : (
                                <div className="text-xs text-gray-400">+</div>
                              )}
                            </div>
                            {meal && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeMeal(day, mealType);
                                }}
                                className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                                title="Remove meal"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shopping List */}
            {getWeekShoppingList().length > 0 && (
              <div className="mt-6 bg-gray-50 rounded-xl p-4">
                <h3 className="text-lg font-bold text-gray-900 mb-3">
                  Week Shopping List ({getWeekShoppingList().length} items)
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                  {getWeekShoppingList()
                    .slice(0, 12)
                    .map((ingredient, index) => (
                      <div
                        key={index}
                        className="p-2 bg-white rounded-lg text-xs text-gray-700"
                      >
                        {ingredient}
                      </div>
                    ))}
                </div>
                {getWeekShoppingList().length > 12 && (
                  <p className="text-xs text-gray-500 mt-2">
                    +{getWeekShoppingList().length - 12} more items
                  </p>
                )}
                <Link
                  href="/grocery"
                  onClick={onClose}
                  className="mt-3 inline-block px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold text-sm hover:opacity-90 transition-opacity"
                >
                  Add to Grocery Cart
                </Link>
              </div>
            )}
          </div>

          {/* Recipe Selection Modal */}
          {showRecipeModal && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10000] p-4"
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
              onClick={(e) => {
                e.stopPropagation();
                setDuplicateWarning(null);
                closeRecipeModal();
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                style={{ position: "relative" }}
              >
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-gray-900">
                    Select Recipe for {selectedMealType}
                  </h3>
                  <button
                    onClick={closeRecipeModal}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </button>
                </div>
                <div className="overflow-y-auto p-6 flex-1">
                  <div className="mb-5 rounded-xl border border-purple-200 bg-purple-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-purple-900">
                        Suggested for your calorie goal
                      </h4>
                      {dailyCalorieGoal !== null && (
                        <span className="text-xs font-semibold text-purple-700">
                          Remaining for {selectedMealType}:{" "}
                          {selectedSlotRemainingCalories} kcal
                        </span>
                      )}
                    </div>
                    {dailyCalorieGoal === null ? (
                      <p className="mt-2 text-xs text-purple-600">
                        Set a daily calorie goal above to see personalized
                        recipe suggestions.
                      </p>
                    ) : recommendedRecipes.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {recommendedRecipes.map((recipe) => (
                          <button
                            key={recipe.id}
                            onClick={() => selectRecipe(recipe)}
                            className="rounded-full border border-purple-300 bg-white px-3 py-1 text-xs font-semibold text-purple-700 hover:bg-purple-100"
                          >
                            {recipe.name} ({getRecipeCalories(recipe)} kcal)
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-purple-700">
                        No calorie-based suggestions found for the current
                        filters.
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">
                        Veg / Non-Veg
                      </label>
                      <select
                        value={selectedFoodTypeFilter}
                        onChange={(e) =>
                          setSelectedFoodTypeFilter(e.target.value)
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="all">All</option>
                        <option value="Vegetarian">Veg</option>
                        <option value="Non-Vegetarian">Non-Veg</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">
                        Diet Filter
                      </label>
                      <select
                        value={selectedDietFilter}
                        onChange={(e) => setSelectedDietFilter(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="all">All Diets</option>
                        <option value="high-protein">High Protein</option>
                        <option value="low-carb">Low Carb</option>
                        <option value="vegan">Vegan</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredRecipes.map((recipe) => (
                      <motion.div
                        key={recipe.id}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => selectRecipe(recipe)}
                        className="border border-gray-200 rounded-xl p-4 cursor-pointer hover:border-purple-500 hover:shadow-lg transition-all"
                      >
                        <img
                          src={recipe.image}
                          alt={recipe.name}
                          className="w-full h-32 object-cover rounded-lg mb-3"
                          loading="lazy"
                        />
                        <h4 className="font-bold text-gray-900 mb-1">
                          {recipe.name}
                        </h4>
                        {recommendedRecipeIds.has(recipe.id) && (
                          <div className="mb-2 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                            Recommended
                          </div>
                        )}
                        <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                          {recipe.instructions}
                        </p>
                        <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                          {recipe.prepTime && <span>⏱️ {recipe.prepTime}</span>}
                          {recipe.servings && <span>👥 {recipe.servings}</span>}
                          {recipe.difficulty && (
                            <span>📊 {recipe.difficulty}</span>
                          )}
                          {getRecipeCalories(recipe) > 0 && (
                            <span>🔥 {getRecipeCalories(recipe)} kcal</span>
                          )}
                          {recipe.category && <span>🍽️ {recipe.category}</span>}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  {filteredRecipes.length === 0 && (
                    <p className="text-sm text-gray-500 text-center mt-6">
                      No recipes match the selected filters.
                    </p>
                  )}
                </div>
              </motion.div>
            </div>
          )}

          {duplicateWarning && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10001] p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
              >
                <h4 className="text-xl font-bold text-gray-900 mb-3">
                  Recipe already planned
                </h4>
                <p className="text-sm text-gray-600 mb-6">{duplicateMessage}</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-end">
                  <button
                    onClick={() => setDuplicateWarning(null)}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Choose Another Recipe
                  </button>
                  <button
                    onClick={confirmDuplicateSelection}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:opacity-90 transition-opacity"
                  >
                    Add Anyway
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body,
  );
};

export default MealPlanModal;
