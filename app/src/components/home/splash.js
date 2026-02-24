"use client";
import React from "react";
import Link from "next/link";
import recipes from "../recipes";
import { motion } from "framer-motion";

export default function Recipe() {
  const featuredRecipes = getRandomRecipes(recipes, 4);
  const mostViewedRecipes = getRandomRecipes(recipes, 7);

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
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 justify-items-center items-center max-w-7xl w-full">
              {featuredRecipes.map((recipe, index) => (
                <Link href={`/ingredients/${recipe.id}`} key={index}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="group relative overflow-hidden rounded-xl shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 w-full"
                  >
                    <div className="overflow-hidden w-full rounded-xl h-72 aspect-square flex-shrink-0 flex-grow-0">
                      <img
                        src={recipe.image}
                        alt={recipe.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                      <span className="text-white font-semibold text-lg">
                        {recipe.tag}
                      </span>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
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
            {mostViewedRecipes.map((recipe, index) => (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: index * 0.12,
                  type: "spring",
                }}
                whileHover={{
                  scale: 1.025,
                  boxShadow: "0 8px 32px 0 rgba(128,0,128,0.15)",
                }}
                className="flex flex-col md:flex-row bg-white/70 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden transition-all duration-300 hover:shadow-pink-200 hover:shadow-2xl group text-center md:text-left max-w-md md:max-w-3xl mx-auto"
                key={recipe.id}
              >
                <div className="relative w-full md:w-1/3 h-48 md:h-64 overflow-hidden rounded-t-3xl md:rounded-t-none md:rounded-l-3xl flex justify-center items-center">
                  <img
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105 max-w-full max-h-full"
                    src={recipe.image}
                    alt={recipe.name}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none rounded-t-3xl md:rounded-t-none md:rounded-l-3xl"></div>
                </div>
                <div className="flex flex-col justify-center p-4 sm:p-6 md:p-8 w-full md:w-2/3 min-h-[16rem]">
                  <h3 className="text-2xl font-extrabold text-gray-900 mb-3 tracking-tight">
                    {recipe.name}
                  </h3>
                  <p className="text-gray-700 mb-7 line-clamp-3 text-base opacity-90">
                    {recipe.instructions}
                  </p>
                  <div>
                    <Link href={`/ingredients/${recipe.id}`}>
                      <motion.button
                        whileHover={{
                          scale: 1.07,
                          boxShadow: "0 4px 24px 0 rgba(236,72,153,0.25)",
                        }}
                        whileTap={{ scale: 0.97 }}
                        className="inline-flex items-center gap-2 px-7 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-full font-bold text-lg shadow-md hover:opacity-95 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:ring-offset-2"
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
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getRandomRecipes(recipes, num) {
  const shuffled = recipes.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, num);
}
