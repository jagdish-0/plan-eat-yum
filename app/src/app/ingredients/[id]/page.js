import Ingredients from "@/components/ingredients";
import React from "react";
import recipes from "@/components/recipes";
import { initialProducts } from "@/app/grocery/page";

export default function IngredientsPage({ params: { id } }) {
  const recipe = recipes.find((r) => r.id.toString() === id);
  return <Ingredients recipe={recipe} initialProducts={initialProducts} />;
}
