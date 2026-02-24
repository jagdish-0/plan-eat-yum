"use client";
import Link from "next/link";
import React, { useState, useEffect, useContext } from "react";
import {
  SearchOutlined,
  MenuOutlined,
  CloseOutlined,
  UserOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import LoginScreen from "../Login";
import SignupScreen from "../Signup";
import UserProfile from "../UserProfile";
import recipes from "../recipes";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { UiActions, ThemeContext } from "@/components/theme";
import { usePathname, useRouter } from "next/navigation";
import Button from "../ui/button";
import UserProfileDropdown from "../UserProfile/UserProfileDropdown";
import MealPlanModal from "../mealplan/MealPlanModal";

const Header = () => {
  const { ui } = useContext(ThemeContext);
  const { isAuthenticated, user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMealPlanModalOpen, setIsMealPlanModalOpen] = useState(false);

  // Define navigation links as an array of objects
  const navLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about" },
    { name: "Recipe", href: "/recipe" },
    { name: "Chef", href: "/chef" },
    { name: "Grocery", href: "/grocery" },
    { name: "Expense Splitter", href: "/ExpenseSplitter" },
  ];

  useEffect(() => {
    // Ensure the header element exists before trying to get its clientHeight
    const headerElement = document.getElementById("header");
    if (headerElement) {
      ui.dispatch(UiActions.HeaderSize, headerElement.clientHeight);
    }
  }, [ui.HeaderActive, ui.Width]);

  const handleLoginSuccess = () => {
    setIsLoginModalOpen(false);
    setIsSignupModalOpen(false);
    // AuthContext's login function already handles setting the user.
    // No need to manually setUser(null) here.
  };

  const closeLoginScreen = () => setIsLoginModalOpen(false);
  const closeSignupScreen = () => setIsSignupModalOpen(false);

  const switchToSignup = () => {
    setIsLoginModalOpen(false);
    setIsSignupModalOpen(true);
  };

  const switchToLogin = () => {
    setIsSignupModalOpen(false);
    setIsLoginModalOpen(true);
  };

  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchQuery(query);
    if (query.length > 0) {
      const filtered = recipes.filter((recipe) =>
        recipe.name.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    // Redirect to advanced search page with query
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push("/search");
    }
  };

  const handleSearchClick = () => {
    // Redirect to advanced search page when search input is clicked
    router.push("/search");
  };

  return (
    <header
      id="header"
      className={`z-50 transition-all duration-300 ${
        ui.Scrolled
          ? "fixed top-4 left-1/2 -translate-x-1/2 w-[min(100%-1rem,1200px)] rounded-2xl bg-white/90 shadow-lg border border-gray-200 backdrop-blur"
          : "absolute left-0 top-0 w-full bg-transparent"
      }`}
    >
      <div
        className={`px-4 py-3 flex items-center justify-between ${
          ui.Scrolled ? "" : "container mx-auto py-4"
        }`}
      >
        {/* Left section: Logo and Navigation */}
        <div className="flex items-center">
          <div className="logo flex items-center flex-shrink-0 relative group">
            <Link href="/">
              <img
                src="/plan-eat-yum.png"
                alt="PlanEatYum"
                className="h-20 object-contain relative z-10"
              />
            </Link>
          </div>
          <nav className="hidden md:flex items-center ml-8 gap-6">
            {navLinks.map((nav) => (
              <Link
                key={nav.name} // Using name as key, assuming unique names
                href={nav.href}
                className={`text-lg font-medium ${
                  pathname === nav.href
                    ? "text-purple-600"
                    : "text-gray-700 hover:text-purple-600"
                }`}
              >
                {nav.name}
              </Link>
            ))}
          </nav>
        </div>
        {/* Right section: Search and Login/User Profile */}
        <div className="flex items-center gap-4">
          <form
            onSubmit={handleSearchSubmit}
            className="relative flex items-center"
          >
            <input
              type="text"
              placeholder="Search recipes... (click for advanced search)"
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 100)}
              onClick={handleSearchClick}
              className="px-4 py-2 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all pr-10 w-64 cursor-pointer"
            />
            <button
              type="submit"
              className="absolute right-0 top-0 h-full px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-r-full hover:opacity-90 transition-opacity flex items-center justify-center"
            >
              <SearchOutlined className="w-5 h-5" />
            </button>
            {isSearchFocused && searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto"
              >
                {searchResults.map((recipe) => (
                  <Link
                    key={`/ingredients/${recipe.id}`}
                    href={`/ingredients/${recipe.id}`}
                    className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                    onClick={() => {
                      setSearchQuery("");
                      setSearchResults([]);
                      setIsSearchFocused(false);
                    }}
                  >
                    {recipe.name}
                  </Link>
                ))}
              </motion.div>
            )}
          </form>

          {/* Meal Plan Button */}
          <button
            onClick={() => setIsMealPlanModalOpen(true)}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white cursor-pointer hover:opacity-90 transition-opacity shadow-md"
            title="Meal Planning Calendar"
          >
            <CalendarOutlined className="text-lg" />
          </button>

          {loading ? (
            <div className="w-10 h-10 flex items-center justify-center">
              Loading...
            </div>
          ) : isAuthenticated ? (
            <UserProfileDropdown />
          ) : (
            <div
              onClick={() => setIsLoginModalOpen(true)}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-200 text-gray-700 cursor-pointer hover:bg-gray-300 transition-colors duration-200 shadow-sm"
              title="Login or Register"
            >
              <UserOutlined className="text-xl" />
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isLoginModalOpen && (
          <LoginScreen
            onClose={closeLoginScreen}
            onSwitchToSignup={switchToSignup}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
        {isSignupModalOpen && (
          <SignupScreen
            onClose={closeSignupScreen}
            onSwitchToLogin={switchToLogin}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
      </AnimatePresence>

      {/* Meal Plan Modal */}
      {isMealPlanModalOpen && (
        <MealPlanModal onClose={() => setIsMealPlanModalOpen(false)} />
      )}
    </header>
  );
};

export default Header;
