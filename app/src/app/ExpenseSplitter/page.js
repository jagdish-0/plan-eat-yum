import ExpenseSplitter from "@/components/ExpenseSplitter/ExpenseLedger";
import React, { Suspense } from "react";

export default function Page() {
  return <Suspense fallback={<p className="p-8 text-center">Loading expense splitter…</p>}><ExpenseSplitter /></Suspense>;
}
