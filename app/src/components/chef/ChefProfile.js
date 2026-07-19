"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import chefs from "../chefs"; // Assuming chefs data is available here
import recipes from "../recipes"; // Assuming recipes data is available here
import Link from "next/link";
import { motion } from "framer-motion";
import { FaInstagram, FaTwitter } from "react-icons/fa"; // Example social icons

const ChefProfile = () => {
  const params = useParams();
  const chefId = parseInt(params.id, 10); // Get the chef ID from the URL and parse it as integer

  const [chef, setChef] = useState(null);
  const [chefRecipes, setChefRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMounted, setIsMounted] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  useEffect(() => {
    setIsMounted(true); // Set mounted to true on the client
    // Simulate fetching chef data
    const foundChef = chefs.find((c) => c.id === chefId);
    if (foundChef) {
      setChef(foundChef);
      // Simulate fetching chef's recipes
      // This assumes recipes have a chefId property
      const relatedRecipes = recipes.filter(
        (recipe) => recipe.chefId === chefId,
      );
      setChefRecipes(relatedRecipes);
      setLoading(false);
    } else {
      setError("Chef not found");
      setLoading(false);
    }
  }, [chefId]); // Re-run effect if chefId changes

  if (!isMounted) {
    return null; // Or a loading spinner, render nothing on the server initially
  }

  if (loading) {
    return (
      <div className="container mx-auto p-8 text-center">
        Loading Chef Profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-8 text-red-500 text-center">
        Error: {error}
      </div>
    );
  }

  if (!chef) {
    return (
      <div className="container mx-auto p-8 text-center">Chef not found.</div>
    );
  }

  return (
    <div className="container mx-auto p-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl shadow-xl p-6 md:p-8 lg:p-10"
      >
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          <div className="flex-shrink-0">
            <img
              className="w-48 h-48 object-cover rounded-full shadow-md"
              src={chef.image}
              alt={chef.name}
            />
          </div>
          <div className="flex-grow text-center md:text-left">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {chef.name}
            </h1>
            <p className="text-gray-600 text-lg mb-4">Expert Chef</p>
            <p className="text-gray-700 mb-6">{chef.description}</p>

            {/* Social Media Links (Add actual links if available in chef data) */}
            <div className="flex items-center justify-center md:justify-start space-x-4 mb-6">
              {/* Example Instagram Link */}
              {/* You would replace '#' with actual social media URLs from chef data if available */}
              <a
                href="#"
                className="text-gray-500 hover:text-pink-600 transition-colors"
                aria-label="Instagram"
              >
                <FaInstagram className="w-6 h-6" />
              </a>
              {/* Example Twitter Link */}
              <a
                href="#"
                className="text-gray-500 hover:text-blue-500 transition-colors"
                aria-label="Twitter"
              >
                <FaTwitter className="w-6 h-6" />
              </a>
              {/* Add more social media links as needed */}
            </div>
          </div>
        </div>

        {/* Chef's Recipes Section */}
        <div className="mt-10 border-t pt-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Recipes by {chef.name}
          </h2>
          {chefRecipes.length === 0 ? (
            <p className="text-gray-600">No recipes found for this chef yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {chefRecipes.map((recipe) => (
                <motion.div
                  key={recipe.id}
                  whileHover={{ y: -5 }}
                  className="bg-gray-50 rounded-lg shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer"
                  onClick={() => setSelectedRecipe(recipe)}
                >
                  <img
                    className="w-full h-40 object-cover"
                    src={recipe.image}
                    alt={recipe.name}
                  />
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-800 truncate">
                      {recipe.name}
                    </h3>
                    <div className="flex items-center justify-between mt-2 text-sm text-gray-600">
                      <span>{recipe.prepTime || "15 min"}</span>
                      <span>{recipe.difficulty || "Easy"}</span>
                    </div>
                    {recipe.calories && (
                      <div className="text-sm text-orange-600 mt-1">
                        🔥 {recipe.calories} kcal
                      </div>
                    )}
                    {recipe.estimatedCost && (
                      <div className="text-sm font-medium text-green-600 mt-1">
                        ₹{recipe.estimatedCost}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Recipe Modal */}
      {selectedRecipe && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedRecipe(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-3xl font-bold text-gray-900">
                      {selectedRecipe.name}
                    </h2>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        selectedRecipe.category === "Vegetarian"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {selectedRecipe.category === "Vegetarian"
                        ? "🥬 Veg"
                        : "🍖 Non-Veg"}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedRecipe(null)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <img
                    src={selectedRecipe.image}
                    alt={selectedRecipe.name}
                    className="w-full h-64 object-cover rounded-lg"
                  />

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600">Prep Time</div>
                      <div className="font-semibold">
                        {selectedRecipe.prepTime || "15 min"}
                      </div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600">Cook Time</div>
                      <div className="font-semibold">
                        {selectedRecipe.cookTime || "30 min"}
                      </div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600">Servings</div>
                      <div className="font-semibold">
                        {selectedRecipe.servings || 4}
                      </div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600">Difficulty</div>
                      <div className="font-semibold">
                        {selectedRecipe.difficulty || "Easy"}
                      </div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600">Calories</div>
                      <div className="font-semibold">
                        {selectedRecipe.calories || "--"} kcal
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold mb-4">Ingredients</h3>
                  <ul className="space-y-2 mb-6">
                    {selectedRecipe.ingredients.map((ingredient, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                        <span className="text-gray-700">{ingredient}</span>
                      </li>
                    ))}
                  </ul>

                  <h3 className="text-xl font-bold mb-4">Instructions</h3>
                  <ol className="space-y-3">
                    {selectedRecipe.steps?.map((step, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-semibold text-sm">
                          {index + 1}
                        </span>
                        <span className="text-gray-700">{step}</span>
                      </li>
                    )) || (
                      <li className="text-gray-700">
                        {selectedRecipe.instructions}
                      </li>
                    )}
                  </ol>
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <Link href={`/ingredients/${selectedRecipe.id}`}>
                  <button className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                    View Full Recipe
                  </button>
                </Link>
                <button
                  onClick={() => setSelectedRecipe(null)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default ChefProfile;
