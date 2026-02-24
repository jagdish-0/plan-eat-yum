"use client";
import React from "react";
import { AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import PageTransition from "../ui/PageTransition";

const MainLayout = ({ children }) => {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-50">
      <AnimatePresence mode="wait">
        <PageTransition key={pathname}>
          <main className="container mx-auto px-4 py-4">{children}</main>
        </PageTransition>
      </AnimatePresence>
    </div>
  );
};

export default MainLayout;
