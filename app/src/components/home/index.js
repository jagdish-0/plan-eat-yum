import React from "react";
// import Recipe from "./splash"; // Commented out static import
// import Chefs from "./splash2";
import ExpenseSplitter from "./splash3";
import AnimatedBackground from "./AnimatedBackground";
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
        <AnimatedBackground coverHeader coverHeightClass="h-80 md:h-[60vh]" />
        <DynamicRecipe /> {/* Use the dynamically imported component */}
        <DynamicChefs />
      </div>
    </>
  );
}
