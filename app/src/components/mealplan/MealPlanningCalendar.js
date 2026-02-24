"use client";
import React, { useState, useEffect } from "react";
import recipes from "../recipes";
import { motion } from "framer-motion";
import Link from "next/link";

const MealPlanningCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedMeals, setSelectedMeals] = useState({});
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedMealType, setSelectedMealType] = useState(null);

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
    }
  }, []);

  // Save meals to localStorage
  const saveMealPlan = (meals) => {
    setSelectedMeals(meals);
    if (typeof window !== "undefined") {
      localStorage.setItem("mealPlan", JSON.stringify(meals));
    }
  };

  const getMealKey = (date, mealType) => {
    return `${date.toISOString().split("T")[0]}-${mealType}`;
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

  const selectRecipe = (recipe) => {
    if (selectedDay && selectedMealType) {
      setMealForDay(selectedDay, selectedMealType, recipe);
      setShowRecipeModal(false);
      setSelectedDay(null);
      setSelectedMealType(null);
    }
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

  const getWeekShoppingList = () => {
    const ingredients = new Set();
    Object.values(selectedMeals).forEach((recipe) => {
      if (recipe && recipe.ingredients) {
        recipe.ingredients.forEach((ing) => ingredients.add(ing));
      }
    });
    return Array.from(ingredients);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-10">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Meal Planning Calendar
          </h1>
          <p className="text-gray-600">Plan your meals for the week ahead</p>
        </div>

        {/* Week Navigation */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigateWeek(-1)}
              className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              ← Previous Week
            </button>
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900">
                {weekStart.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
              <button
                onClick={goToToday}
                className="text-sm text-purple-600 hover:text-purple-700 mt-1"
              >
                Go to Today
              </button>
            </div>
            <button
              onClick={() => navigateWeek(1)}
              className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              Next Week →
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day, dayIndex) => (
              <div
                key={dayIndex}
                className={`border rounded-xl p-3 ${
                  isToday(day)
                    ? "border-purple-500 bg-purple-50"
                    : "border-gray-200 bg-white"
                }`}
              >
                <div className="text-center mb-3">
                  <div className="text-xs text-gray-500 mb-1">
                    {day.toLocaleDateString("en-US", { weekday: "short" })}
                  </div>
                  <div
                    className={`text-lg font-bold ${
                      isToday(day) ? "text-purple-600" : "text-gray-900"
                    }`}
                  >
                    {day.getDate()}
                  </div>
                </div>

                {/* Meal Types */}
                <div className="space-y-2">
                  {mealTypes.map((mealType) => {
                    const meal = getMealForDay(day, mealType);
                    return (
                      <div
                        key={mealType}
                        className="relative group"
                        onClick={() => openRecipeModal(day, mealType)}
                      >
                        <div
                          className={`p-2 rounded-lg border-2 border-dashed cursor-pointer transition-all ${
                            meal
                              ? "border-purple-300 bg-purple-50"
                              : "border-gray-200 hover:border-purple-300 hover:bg-gray-50"
                          }`}
                        >
                          <div className="text-xs font-semibold text-gray-600 mb-1">
                            {mealType}
                          </div>
                          {meal ? (
                            <div className="text-xs text-gray-800 line-clamp-2">
                              {meal.name}
                            </div>
                          ) : (
                            <div className="text-xs text-gray-400">
                              Click to add
                            </div>
                          )}
                        </div>
                        {meal && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeMeal(day, mealType);
                            }}
                            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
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
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Week Shopping List
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {getWeekShoppingList().map((ingredient, index) => (
                <div
                  key={index}
                  className="p-2 bg-gray-50 rounded-lg text-sm text-gray-700"
                >
                  {ingredient}
                </div>
              ))}
            </div>
            <Link
              href="/grocery"
              className="mt-4 inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold hover:opacity-90 transition-opacity"
            >
              Add to Grocery Cart
            </Link>
          </div>
        )}

        {/* Recipe Selection Modal */}
        {showRecipeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-900">
                  Select Recipe for {selectedMealType}
                </h3>
                <button
                  onClick={() => {
                    setShowRecipeModal(false);
                    setSelectedDay(null);
                    setSelectedMealType(null);
                  }}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              <div className="overflow-y-auto p-6 flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recipes.map((recipe) => (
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
                      <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                        {recipe.instructions}
                      </p>
                      <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                        {recipe.prepTime && <span>⏱️ {recipe.prepTime}</span>}
                        {recipe.servings && <span>👥 {recipe.servings}</span>}
                        {recipe.difficulty && (
                          <span>📊 {recipe.difficulty}</span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MealPlanningCalendar;
