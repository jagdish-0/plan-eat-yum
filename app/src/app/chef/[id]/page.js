import ChefProfile from "@/components/chef/ChefProfile";
import React from "react";
import ChefViewTracker from "@/components/tracking/ChefViewTracker";

// This will be the page component for individual chef profiles
export default function ChefProfilePage({ params }) {
  const { id } = params;
  return (
    <>
      <ChefViewTracker id={id} />
      <ChefProfile params={params} />
    </>
  );
}
