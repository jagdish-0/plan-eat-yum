"use client";

import { useEffect } from "react";

export default function RecipeViewTracker({ id }) {
  useEffect(() => {
    if (typeof window === "undefined" || !id) return;

    try {
      const key = "recipeViews";
      const raw = window.localStorage.getItem(key);
      const data = raw ? JSON.parse(raw) || {} : {};
      const numericId = id.toString();
      const current = typeof data[numericId] === "number" ? data[numericId] : 0;
      data[numericId] = current + 1;
      window.localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // ignore localStorage errors
    }
  }, [id]);

  return null;
}
