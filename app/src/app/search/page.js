import AdvancedSearch from "@/components/search/AdvancedSearch";
import React, { Suspense } from "react";

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AdvancedSearch />
    </Suspense>
  );
}
