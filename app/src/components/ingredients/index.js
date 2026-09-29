"use client";

import React, { useState, useEffect } from "react";
import {
  FaShoppingCart,
  FaHeart,
  FaShare,
  FaPrint,
  FaClock,
  FaUsers,
  FaPlusCircle,
  FaMinusCircle,
} from "react-icons/fa";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  getSavedRecipesForCurrentUser,
  toggleSavedRecipe,
} from "../../lib/api";

const Ingredients = ({ recipe, initialProducts }) => {
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isSavingFavorite, setIsSavingFavorite] = useState(false);
  const [showCopied, setShowCopied] = useState(false);
  const [cart, setCart] = useState([]);
  const [servings, setServings] = useState(recipe.servings || 4);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem("groceryCart");
      if (savedCart) {
        try {
          setCart(JSON.parse(savedCart));
        } catch (e) {
          console.error(
            "Failed to parse cart from local storage in Ingredients component",
            e,
          );
          setCart([]);
        }
      }
    }
  }, []);

  const updateCart = (newCart) => {
    setCart(newCart);
    if (typeof window !== "undefined") {
      if (newCart.length > 0) {
        localStorage.setItem("groceryCart", JSON.stringify(newCart));
      } else {
        localStorage.removeItem("groceryCart");
      }
    }
  };

  const getMatchingProduct = (ingredient) => {
    const ingredientLower = ingredient.toLowerCase();
    const mappings = {
      oil: ["vegetable oil", "cooking oil"],
      onion: ["onions", "fresh onions"],
      tomato: ["tomatoes", "fresh tomatoes"],
      potato: ["potatoes", "fresh potatoes"],
      garlic: ["garlic cloves", "fresh garlic"],
      ginger: ["fresh ginger", "ginger root"],
      rice: ["basmati rice", "jasmine rice", "cooked rice"],
      salt: ["table salt", "sea salt"],
      pepper: ["black pepper", "ground pepper"],
      chili: ["chili powder", "red chili powder"],
      cumin: ["cumin powder", "ground cumin"],
      coriander: ["coriander powder", "ground coriander"],
      turmeric: ["turmeric powder", "ground turmeric"],
      "garam masala": ["garam masala powder"],
      paneer: ["cottage cheese", "fresh paneer"],
      yogurt: ["curd", "plain yogurt"],
      milk: ["whole milk", "fresh milk"],
      butter: ["unsalted butter", "clarified butter"],
      flour: ["all-purpose flour", "wheat flour"],
      sugar: ["white sugar", "granulated sugar"],
    };

    return initialProducts.find((product) => {
      const productLower = product.name.toLowerCase();
      if (
        ingredientLower.includes(productLower) ||
        productLower.includes(ingredientLower)
      ) {
        return true;
      }

      return Object.entries(mappings).some(
        ([key, values]) =>
          ingredientLower.includes(key) &&
          values.some((value) => productLower.includes(value)),
      );
    });
  };

  const getCartItem = (ingredient) => {
    const matchingProduct = getMatchingProduct(ingredient);
    if (matchingProduct) return matchingProduct;

    return {
      id: `custom-${ingredient.replace(/\s+/g, "-")}`.toLowerCase(),
      name: ingredient,
      category: "Other (Recipe Ingredient)",
      price: 0,
      image: "/placeholder-food.png",
      stock: 100,
    };
  };

  const handleUpdateQuantity = (ingredient, change) => {
    const currentCart = JSON.parse(localStorage.getItem("groceryCart") || "[]");
    const itemToAddOrUpdate = getCartItem(ingredient);

    const existingItemIndex = currentCart.findIndex(
      (item) => item.id === itemToAddOrUpdate.id,
    );
    const newCart = [...currentCart];

    if (existingItemIndex > -1) {
      newCart[existingItemIndex].quantity += change;
      if (newCart[existingItemIndex].quantity <= 0) {
        newCart.splice(existingItemIndex, 1);
      }
    } else if (change > 0) {
      newCart.push({ ...itemToAddOrUpdate, quantity: 1 });
    }

    updateCart(newCart);
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: recipe.name,
        text: `Check out this recipe for ${recipe.name}!`,
        url: window.location.href,
      });
    } catch (err) {
      navigator.clipboard.writeText(window.location.href);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  useEffect(() => {
    if (typeof window === "undefined" || !recipe?.id) {
      setIsFavorite(false);
      return;
    }

    if (!isAuthenticated || !user?.id) {
      setIsFavorite(false);
      return;
    }

    let isMounted = true;

    const syncFavoriteState = async () => {
      try {
        const saved = await getSavedRecipesForCurrentUser(user);
        if (isMounted) {
          setIsFavorite(saved.includes(String(recipe.id)));
        }
      } catch {
        if (isMounted) {
          setIsFavorite(false);
        }
      }
    };

    syncFavoriteState();
    return () => {
      isMounted = false;
    };
  }, [recipe?.id, user?.id, isAuthenticated]);

  if (!recipe) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 flex justify-center items-center">
        <div className="text-center text-red-600 font-bold text-2xl">
          Recipe not found.
        </div>
      </div>
    );
  }

  const toggleFavorite = async () => {
    if (typeof window === "undefined" || !recipe?.id) return;

    if (!isAuthenticated || !user?.id) {
      window.dispatchEvent(new CustomEvent("openLoginModal"));
      addToast("Please log in to save recipes.", "warning");
      return;
    }

    if (isSavingFavorite) return;

    const previousFavorite = isFavorite;
    const nextFavorite = !previousFavorite;
    setIsSavingFavorite(true);
    setIsFavorite(nextFavorite);

    try {
      const savedIds = await toggleSavedRecipe(user, recipe.id, nextFavorite);
      setIsFavorite(savedIds.includes(String(recipe.id)));
    } catch (error) {
      setIsFavorite(previousFavorite);
      addToast(
        error?.message || "Could not update saved recipes.",
        "error",
      );
    } finally {
      setIsSavingFavorite(false);
    }
  };

  const handleShopAll = () => {
    if (typeof window === "undefined") return;

    const currentCart = JSON.parse(localStorage.getItem("groceryCart") || "[]");
    const newCart = [...currentCart];

    recipe.ingredients.forEach((ingredient) => {
      const itemToAddOrUpdate = getCartItem(ingredient);

      const existingItemIndex = newCart.findIndex(
        (item) => item.id === itemToAddOrUpdate.id,
      );

      if (existingItemIndex > -1) {
        newCart[existingItemIndex].quantity += 1;
      } else {
        newCart.push({ ...itemToAddOrUpdate, quantity: 1 });
      }
    });

    updateCart(newCart);
    alert(`All ingredients for ${recipe.name} added to cart!`);
  };

  // Scale ingredient quantities based on servings
  const scaleIngredient = (ingredient, originalServings, newServings) => {
    if (originalServings === newServings) return ingredient;

    const ratio = newServings / originalServings;

    // Match numbers (including fractions) in the ingredient string
    return ingredient.replace(
      /(\d+(?:\/\d+)?(?:\.\d+)?)\s*([a-zA-Z]+)?/g,
      (match, number, unit) => {
        let numValue;

        // Handle fractions
        if (number.includes("/")) {
          const [num, den] = number.split("/").map(Number);
          numValue = num / den;
        } else {
          numValue = parseFloat(number);
        }

        // Scale the number
        const scaled = numValue * ratio;

        // Format the result nicely
        let formatted;
        if (scaled < 1) {
          // For small numbers, show as fraction if reasonable
          const rounded = Math.round(scaled * 8) / 8;
          if (rounded === Math.floor(rounded)) {
            formatted = rounded.toString();
          } else {
            // Try to find a simple fraction
            const fractions = [
              [1, 8, "1/8"],
              [1, 4, "1/4"],
              [1, 3, "1/3"],
              [1, 2, "1/2"],
              [2, 3, "2/3"],
              [3, 4, "3/4"],
            ];
            let found = false;
            for (const [n, d, str] of fractions) {
              if (Math.abs(rounded - n / d) < 0.01) {
                formatted = str;
                found = true;
                break;
              }
            }
            if (!found) {
              formatted = rounded.toFixed(1);
            }
          }
        } else {
          formatted = Math.round(scaled * 2) / 2; // Round to nearest 0.5
          if (formatted === Math.floor(formatted)) {
            formatted = formatted.toString();
          } else {
            formatted = formatted.toFixed(1);
          }
        }

        return unit ? `${formatted} ${unit}` : formatted;
      },
    );
  };

  const originalServings = recipe.servings || 4;
  const scaledIngredients = recipe.ingredients.map((ing) =>
    scaleIngredient(ing, originalServings, servings),
  );

  const groupedIngredients = scaledIngredients.reduce((acc, ingredient) => {
    const category = "Other";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(ingredient);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
          <div className="relative">
            <img
              src={recipe.image}
              alt={recipe.name}
              className="w-full h-96 object-cover"
            />
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                onClick={toggleFavorite}
                disabled={isSavingFavorite}
                className={`p-2 rounded-full ${
                  isFavorite ? "bg-red-500" : "bg-white"
                } shadow-md hover:scale-110 transition-transform disabled:opacity-60`}
                aria-label={isFavorite ? "Remove recipe from saved list" : "Save recipe"}
              >
                <FaHeart
                  className={`w-6 h-6 ${
                    isFavorite ? "text-white" : "text-red-500"
                  }`}
                />
              </button>
              <button
                onClick={handleShare}
                className="p-2 bg-white rounded-full shadow-md hover:scale-110 transition-transform"
              >
                <FaShare className="w-6 h-6 text-gray-600" />
              </button>
              <button
                onClick={handlePrint}
                className="p-2 bg-white rounded-full shadow-md hover:scale-110 transition-transform"
              >
                <FaPrint className="w-6 h-6 text-gray-600" />
              </button>
            </div>
          </div>
          <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {recipe.name}
            </h1>
            <p className="text-gray-600 mb-6">{recipe.instructions}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="flex items-center gap-2 text-gray-600">
                <FaClock className="w-5 h-5" />
                <span>Prep Time: {recipe.prepTime || "30 mins"}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <FaUsers className="w-5 h-5" />
                <span>Serves: {recipe.servings || recipe.serves || "4"}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <span>🔥</span>
                <span>Calories: {recipe.calories || "--"} kcal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recipe Scaling Calculator */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              Recipe Scaling Calculator
            </h2>
            <button
              onClick={() => setServings(recipe.servings || 4)}
              className="text-sm text-purple-600 hover:text-purple-700"
            >
              Reset to Original
            </button>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <label className="text-gray-700 font-medium">
              Number of Servings:
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setServings(Math.max(1, servings - 1))}
                className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center font-bold text-gray-700"
              >
                −
              </button>
              <input
                type="number"
                min="1"
                value={servings}
                onChange={(e) =>
                  setServings(Math.max(1, parseInt(e.target.value) || 1))
                }
                className="w-20 text-center border border-gray-300 rounded-lg py-2 font-semibold text-lg"
              />
              <button
                onClick={() => setServings(servings + 1)}
                className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center font-bold text-gray-700"
              >
                +
              </button>
            </div>
            <div className="text-sm text-gray-600">
              {servings !== (recipe.servings || 4) && (
                <span className="text-purple-600 font-semibold">
                  {((servings / (recipe.servings || 4)) * 100).toFixed(0)}% of
                  original
                </span>
              )}
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Adjust the number of servings and all ingredient quantities will be
            automatically scaled.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Ingredients{" "}
            {servings !== (recipe.servings || 4) &&
              `(for ${servings} ${servings === 1 ? "serving" : "servings"})`}
          </h2>
          <div className="space-y-4">
            {Object.entries(groupedIngredients).map(
              ([category, ingredients]) => (
                <div key={category}>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">
                    {category}
                  </h3>
                  <ul className="space-y-2">
                    {ingredients.map((ingredient, index) => {
                      const originalIngredient = recipe.ingredients[index];
                      const tempId = getCartItem(originalIngredient).id;
                      const itemInCart = cart.find(
                        (item) => item.id === tempId,
                      );
                      const quantity = itemInCart ? itemInCart.quantity : 0;

                      return (
                        <li
                          key={index}
                          className="flex items-center justify-between gap-3 text-gray-700"
                        >
                          <span
                            className={
                              servings !== originalServings
                                ? "font-medium text-purple-700"
                                : ""
                            }
                          >
                            {ingredient}
                          </span>
                          <div className="flex items-center gap-2">
                            {quantity === 0 ? (
                              <button
                                onClick={() =>
                                  handleUpdateQuantity(originalIngredient, 1)
                                }
                                className="flex items-center gap-1 px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 transition-colors"
                              >
                                <FaPlusCircle className="w-3 h-3" /> Add
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() =>
                                    handleUpdateQuantity(originalIngredient, -1)
                                  }
                                  className="p-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300 transition-colors"
                                  aria-label="Decrease quantity"
                                >
                                  <FaMinusCircle className="w-3 h-3" />
                                </button>
                                <span className="font-semibold text-gray-900">
                                  {quantity}
                                </span>
                                <button
                                  onClick={() =>
                                    handleUpdateQuantity(originalIngredient, 1)
                                  }
                                  className="p-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300 transition-colors"
                                  aria-label="Increase quantity"
                                >
                                  <FaPlusCircle className="w-3 h-3" />
                                </button>
                              </>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ),
            )}
          </div>
          <div className="flex justify-end mt-6">
            <button
              onClick={handleShopAll}
              className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white font-semibold rounded-md shadow-md hover:bg-green-600 transition-colors"
            >
              <FaShoppingCart /> Shop All Ingredients
            </button>
          </div>
        </div>

        {/* Recipe Details */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Recipe Details</h2>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                recipe.category === "Vegetarian"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {recipe.category === "Vegetarian"
                ? "🥬 Vegetarian"
                : "🍖 Non-Vegetarian"}
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">Prep Time</div>
              <div className="font-semibold text-lg">
                {recipe.prepTime || "15 min"}
              </div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">Cook Time</div>
              <div className="font-semibold text-lg">
                {recipe.cookTime || "30 min"}
              </div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">Servings</div>
              <div className="font-semibold text-lg">
                {recipe.servings || 4}
              </div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">Difficulty</div>
              <div className="font-semibold text-lg">
                {recipe.difficulty || "Easy"}
              </div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">Calories</div>
              <div className="font-semibold text-lg">
                {recipe.calories || "--"} kcal
              </div>
            </div>
          </div>
          {recipe.estimatedCost && (
            <div className="text-center p-4 bg-green-50 rounded-lg mb-6">
              <div className="text-sm text-green-600">Estimated Cost</div>
              <div className="font-bold text-2xl text-green-700">
                ₹{recipe.estimatedCost}
              </div>
              <div className="text-xs text-green-600">
                Per serving: ₹
                {Math.round(recipe.estimatedCost / (recipe.servings || 4))}
              </div>
              <div className="mt-2 text-xs text-gray-600">
                Based on current market prices
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Cooking Instructions
          </h2>
          <div className="prose max-w-none">
            <ol className="space-y-4">
              {(recipe.steps?.length
                ? recipe.steps
                : recipe.instructions
                  ? recipe.instructions.split(/\r?\n/).filter((s) => s.trim().length > 5)
                  : []
              ).map((step, index) => (
                <li
                  key={index}
                  className="text-gray-700 flex items-start gap-3"
                >
                  <span className="flex-shrink-0 w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-semibold text-sm">
                    {index + 1}
                  </span>
                  <span className="pt-1">{step}</span>
                </li>
              )) || <li className="text-gray-700">{recipe.instructions}</li>}
            </ol>
          </div>
        </div>

        {showCopied && (
          <div className="fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg">
            Link copied to clipboard!
          </div>
        )}
      </div>
    </div>
  );
};

export async function getStaticPaths() {
  const paths = recipes.map((recipe) => ({
    params: { id: recipe.id.toString() },
  }));

  return { paths, fallback: false };
}

export async function getStaticProps({ params }) {
  const recipe = recipes.find((r) => r.id.toString() === params.id);

  return { props: { recipe } };
}

export default Ingredients;
