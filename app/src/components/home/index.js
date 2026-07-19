import React from "react";
import Splash3 from "./splash3";
import dynamic from "next/dynamic"; // Import dynamic

const DynamicRecipe = dynamic(() => import("./splash"), { ssr: false }); // Dynamically import Recipe
const DynamicChefs = dynamic(() => import("./splash2"), { ssr: false });

export default function HomeScreen() {
  return (
    <>
      <div className="relative w-full overflow-hidden">
        <Splash3 />
      </div>
      <div className="relative w-full pb-12">
        <DynamicRecipe /> {/* Use the dynamically imported component */}
        <DynamicChefs />
      </div>
    </>
  );
}
