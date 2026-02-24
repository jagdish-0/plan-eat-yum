"use client";
import React from "react";

export const RecipeCardSkeleton = () => {
  return (
    <div className="flex flex-col md:flex-row bg-white rounded-3xl shadow-xl overflow-hidden w-full max-w-5xl animate-pulse">
      <div className="w-full md:w-2/5 h-60 md:h-auto bg-gray-300"></div>
      <div className="flex-grow p-6 md:p-8 flex flex-col justify-center md:w-3/5">
        <div className="flex justify-between items-start mb-3">
          <div className="h-8 w-48 bg-gray-300 rounded"></div>
          <div className="h-6 w-20 bg-gray-300 rounded-full"></div>
        </div>
        <div className="space-y-2 mb-6">
          <div className="h-4 bg-gray-300 rounded w-full"></div>
          <div className="h-4 bg-gray-300 rounded w-5/6"></div>
          <div className="h-4 bg-gray-300 rounded w-4/6"></div>
        </div>
        <div className="h-12 w-40 bg-gray-300 rounded-full"></div>
      </div>
    </div>
  );
};

export const RecipeListSkeleton = ({ count = 3 }) => {
  return (
    <div className="pt-5 flex flex-col gap-10 items-center">
      {Array.from({ length: count }).map((_, index) => (
        <RecipeCardSkeleton key={index} />
      ))}
    </div>
  );
};

export default RecipeCardSkeleton;
