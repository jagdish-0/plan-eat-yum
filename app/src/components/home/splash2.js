"use client";
import React from "react";
import Link from "next/link";
import chefs from "../chefs";
import { motion } from "framer-motion";

export default function Chefs() {
  const featuredChefs = getRandomChefs(chefs, 4);
  const mostViewedchefs = getRandomChefs(chefs, 7);
  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-800 relative">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
              Featured Chefs
            </span>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"></div>
          </h2>

          <div className="flex justify-center">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 justify-items-center items-center max-w-7xl w-full">
              {featuredChefs.map((chef, index) => (
                <Link href={`/chef/${chef.id}`} key={index}>
                  <div className="group relative overflow-hidden rounded-xl shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 w-full">
                    <div className="overflow-hidden w-full rounded-xl h-72 aspect-square">
                      <img
                        src={chef.image}
                        alt={chef.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                      <span className="text-white font-semibold text-lg">
                        {chef.name}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <h2 className="text-4xl font-bold text-center mb-12 text-gray-800 relative">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
            Most Viewed Chefs
          </span>
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"></div>
        </h2>

        <div className=" pb-4">
          {mostViewedchefs.map((chef, index) => (
            <div
              className="flex flex-col md:flex-row mb-10 max-w-md md:max-w-3xl mx-auto bg-white/70 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden transition-all duration-300 hover:shadow-pink-200 hover:shadow-2xl group text-center md:text-left w-full"
              key={chef.id}
            >
              <div className="flex-shrink-0 w-full md:w-1/3 h-64 md:h-72 overflow-hidden">
                <img
                  className="w-full h-full object-cover"
                  src={chef.image}
                  alt={chef.name}
                />
              </div>
              <div className="flex-grow p-4 sm:p-6 md:p-8 space-y-3 md:space-y-5 min-w-0">
                <h4 className="text-3xl font-bold">{chef.name}</h4>
                <p>{chef.bio}</p>
                <div className="flex ">
                  <Link href={`/chef/${chef.id}`}>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-2  bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-medium hover:opacity-90 transition-opacity shadow-md hover:shadow-lg flex items-center gap-2"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      View Profile
                    </motion.button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className=" text-center pb-10 space-y-7 font-mono">
          <p className="text-3xl font-semibold">
            Split bills easily, keep friendships strong.
          </p>
          <p className="font-semibold text-2xl">
            Split your Expense here! Using Our best Feature of{" "}
            <Link href="/ExpenseSplitter">ExpenseSplitter.</Link>
          </p>
        </div>
      </div>
    </>
  );
}

function getRandomChefs(chefs, num) {
  const shuffled = chefs.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, num);
}
