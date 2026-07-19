"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import chefs from "../chefs";
import { motion } from "framer-motion";

export default function Chefs() {
  const [featuredChefs, setFeaturedChefs] = useState([]);
  const [mostViewedchefs, setMostViewedChefs] = useState([]);
  const [followedChefs, setFollowedChefs] = useState([]);

  const handleFollowToggle = (chefId) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    setFollowedChefs((prev) => {
      const isFollowed = prev.includes(chefId);
      const next = isFollowed
        ? prev.filter((id) => id !== chefId)
        : [...prev, chefId];

      if (!isFollowed && typeof window !== "undefined") {
        try {
          const key = "chefViews";
          const raw = window.localStorage.getItem(key);
          const data = raw ? JSON.parse(raw) || {} : {};
          const numericId = chefId.toString();
          const current =
            typeof data[numericId] === "number" ? data[numericId] : 0;
          data[numericId] = current + 1;
          window.localStorage.setItem(key, JSON.stringify(data));
        } catch {
          // ignore localStorage errors
        }
      }

      return next;
    });
  };

  useEffect(() => {
    if (typeof window === "undefined") {
      setFeaturedChefs(chefs.slice(0, 4));
      setMostViewedChefs(chefs.slice(0, 7));
      return;
    }

    let views = {};
    try {
      const raw = window.localStorage.getItem("chefViews");
      views = raw ? JSON.parse(raw) || {} : {};
    } catch {
      views = {};
    }

    const sorted = [...chefs].sort((a, b) => {
      const av = views[a.id] || 0;
      const bv = views[b.id] || 0;
      if (bv !== av) return bv - av;
      return a.id - b.id;
    });

    setFeaturedChefs(sorted.slice(0, 4));
    setMostViewedChefs(sorted.slice(0, 7));
  }, []);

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
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 justify-items-center items-stretch max-w-7xl w-full">
              {featuredChefs.map((chef, index) => (
                <Link
                  href={`/chef/${chef.id}`}
                  key={index}
                  className="w-full flex justify-center"
                >
                  <motion.div
                    whileHover={{ y: -6, scale: 1.02 }}
                    className="group relative flex w-full max-w-xs min-h-[340px] flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white/90 shadow-lg backdrop-blur-sm transition-all duration-300 hover:shadow-2xl"
                  >
                    <div className="relative h-60 w-full overflow-hidden bg-slate-100/90">
                      <img
                        src={chef.image}
                        alt={chef.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex flex-1 flex-col px-6 pb-5 pt-2 bg-gradient-to-t from-white via-white to-white/80">
                      <div className="space-y-1">
                        <h3 className="truncate text-lg font-semibold text-gray-900">
                          {chef.name}
                        </h3>
                        <p className="text-sm text-gray-500 line-clamp-2">
                          {chef.bio ||
                            "Chef who focuses on simplicity, flavor & everyday usability."}
                        </p>
                      </div>

                      <div className="mt-5 flex justify-end">
                        {(() => {
                          const isFollowed = followedChefs.includes(chef.id);
                          return (
                            <motion.button
                              type="button"
                              onClick={handleFollowToggle(chef.id)}
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.98 }}
                              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold shadow-sm transition-colors duration-200 ${
                                isFollowed
                                  ? "bg-gray-900 text-white"
                                  : "border border-gray-200 bg-gray-100/80 text-gray-900 hover:bg-gray-100"
                              }`}
                            >
                              <span>{isFollowed ? "Following" : "Follow"}</span>
                              <span className="text-sm leading-none">
                                {isFollowed ? "✓" : "+"}
                              </span>
                            </motion.button>
                          );
                        })()}
                      </div>
                    </div>
                  </motion.div>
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

        <div className="pb-4 space-y-10">
          {mostViewedchefs.map((chef, index) => (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
              whileHover={{ y: -4 }}
              className="group mx-auto flex w-full max-w-md min-h-[260px] flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white/80 shadow-xl backdrop-blur-md transition-all duration-300 hover:shadow-2xl md:max-w-3xl md:flex-row text-center md:text-left"
              key={chef.id}
            >
              <div className="relative h-56 w-full overflow-hidden bg-slate-100 md:h-64 md:w-5/12">
                <img
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  src={chef.image}
                  alt={chef.name}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-transparent md:bg-gradient-to-r md:from-black/25 md:via-black/0 md:to-transparent" />
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-7">
                <div className="space-y-2">
                  <h4 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                    {chef.name}
                  </h4>
                  <p className="text-gray-700/90 line-clamp-3">{chef.bio}</p>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {(() => {
                    const isFollowed = followedChefs.includes(chef.id);
                    return (
                      <motion.button
                        type="button"
                        onClick={handleFollowToggle(chef.id)}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold shadow-sm transition-colors duration-200 ${
                          isFollowed
                            ? "bg-gray-900 text-white"
                            : "border border-gray-200 bg-gray-100/80 text-gray-900 hover:bg-gray-100"
                        }`}
                      >
                        <span>{isFollowed ? "Following" : "Follow"}</span>
                        <span className="text-base leading-none">
                          {isFollowed ? "✓" : "+"}
                        </span>
                      </motion.button>
                    );
                  })()}

                  <Link href={`/chef/${chef.id}`} className="w-full sm:w-auto">
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-colors duration-200 hover:bg-gray-800"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      View Profile
                    </motion.button>
                  </Link>
                </div>
              </div>
            </motion.div>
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
