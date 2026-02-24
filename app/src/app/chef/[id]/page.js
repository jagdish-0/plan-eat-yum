import ChefProfile from "@/components/chef/ChefProfile";
import React from "react";

// This will be the page component for individual chef profiles
export default function ChefProfilePage({ params }) {
  return <ChefProfile params={params} />;
}
