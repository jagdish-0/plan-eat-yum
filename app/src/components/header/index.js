"use client";
import Link from "next/link";
import React, {
  useState,
  useEffect,
  useContext,
  useCallback,
  useTransition,
} from "react";
import dynamic from "next/dynamic";
import {
  SearchOutlined,
  UserOutlined,
  CalendarOutlined,
  HeartOutlined,
  MenuOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { UiActions, ThemeContext } from "@/components/theme";
import { usePathname, useRouter } from "next/navigation";
import UserProfileDropdown from "../UserProfile/UserProfileDropdown";

const LoginScreen = dynamic(() => import("../Login"), { ssr: false });
const SignupScreen = dynamic(() => import("../Signup"), { ssr: false });
const MealPlanModal = dynamic(() => import("../mealplan/MealPlanModal"), {
  ssr: false,
});

const navLinks = [
  { name: "Home", href: "/" },
  { name: "My Kitchen", href: "/pantry" },
  { name: "Recipes", href: "/cook" },
  { name: "Chef", href: "/chef" },
  { name: "Grocery", href: "/grocery" },
  { name: "Expense Splitter", href: "/ExpenseSplitter" },
];

const Header = () => {
  const { ui } = useContext(ThemeContext);
  const { isAuthenticated, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [recipesData, setRecipesData] = useState([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMealPlanModalOpen, setIsMealPlanModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const headerElement = document.getElementById("header");
    if (headerElement) {
      ui.dispatch(UiActions.HeaderSize, headerElement.clientHeight);
    }
  }, [ui.Width]);

  useEffect(() => {
    const routesToPrefetch = [
      "/",
      "/about",
      "/recipe",
      "/chef",
      "/grocery",
      "/ExpenseSplitter",
      "/search",
      "/mealplan",
    ];

    routesToPrefetch.forEach((route) => {
      router.prefetch(route);
    });
  }, [router]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const warmup = () => {
      import("../Login");
      import("../Signup");
      import("../mealplan/MealPlanModal");
    };

    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(warmup);
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = window.setTimeout(warmup, 1200);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const openLoginModal = () => setIsLoginModalOpen(true);
    window.addEventListener("openLoginModal", openLoginModal);

    return () => {
      window.removeEventListener("openLoginModal", openLoginModal);
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const loadRecipes = useCallback(async () => {
    if (recipesData.length > 0) {
      return recipesData;
    }

    const recipesModule = await import("../recipes");
    const loadedRecipes = recipesModule.default || [];
    setRecipesData(loadedRecipes);
    return loadedRecipes;
  }, [recipesData]);

  const warmupAuthChunks = useCallback(() => {
    import("../Login");
    import("../Signup");
  }, []);

  const warmupMealPlanChunk = useCallback(() => {
    import("../mealplan/MealPlanModal");
  }, []);

  const navigate = useCallback(
    (href) => {
      startTransition(() => {
        router.push(href);
      });
    },
    [router],
  );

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

  const handleSearchChange = async (event) => {
    const query = event.target.value;
    setSearchQuery(query);
    setSearchResults([]);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/cook?q=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate("/cook");
    }
  };

  const handleSearchFocus = () => {
    setIsSearchFocused(true);
  };

  return (
    <header
      id="header"
      className={`z-40 transition-all duration-300 ${
        ui.Scrolled
          ? "fixed top-0 md:top-4 left-0 md:left-1/2 md:-translate-x-1/2 w-full md:w-[min(100%-1rem,1200px)] rounded-none md:rounded-2xl bg-white shadow-md md:shadow-lg border-b md:border border-gray-200"
          : "fixed left-0 top-0 w-full bg-white shadow-sm border-b border-gray-200"
      }`}
    >
      <div
        className={`px-4 py-3 flex items-center justify-between ${
          ui.Scrolled ? "" : "container mx-auto py-3 md:py-4"
        }`}
      >
        {/* Left section: Logo and Navigation */}
        <div className="flex items-center">
          <div className="logo flex items-center flex-shrink-0 relative group">
            <Link href="/">
              <img
                src="/images/feasto.png"
                alt="Feasto"
                className="h-14 w-14 object-contain relative z-10"
              />
            </Link>
          </div>
          <nav className="hidden xl:flex items-center ml-6 gap-5">
            {navLinks.map((nav) => (
              <Link
                key={nav.name} // Using name as key, assuming unique names
                href={nav.href}
                prefetch
                className={`text-sm font-medium ${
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
        <div className="flex items-center gap-2 md:gap-4">
          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden sm:flex items-center"
          >
            <input
              type="text"
              placeholder="Search recipes..."
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={handleSearchFocus}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 100)}
              aria-label="Search recipes"
              className="px-3 md:px-4 py-2 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all pr-10 w-36 lg:w-44 text-sm"
            />
            <button
              type="submit"
              aria-label="Find recipes"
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
                    prefetch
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
            onMouseEnter={warmupMealPlanChunk}
            onFocus={warmupMealPlanChunk}
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white cursor-pointer hover:opacity-90 transition-opacity shadow-md"
            title="Meal Planning Calendar"
          >
            <CalendarOutlined className="text-lg" />
          </button>

          <Link
            href="/liked"
            prefetch
            aria-label="Open liked recipes"
            title="Liked Recipes"
            className={`flex items-center justify-center w-10 h-10 rounded-full border transition-colors shadow-sm ${
              pathname === "/liked"
                ? "border-red-200 bg-red-50 text-red-600"
                : "border-gray-200 bg-white text-gray-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            }`}
          >
            <HeartOutlined className="text-lg" />
          </Link>

          {loading ? (
            <div className="w-10 h-10 flex items-center justify-center">
              Loading...
            </div>
          ) : isAuthenticated ? (
            <UserProfileDropdown />
          ) : (
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              onMouseEnter={warmupAuthChunks}
              onFocus={warmupAuthChunks}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-200 text-gray-700 cursor-pointer hover:bg-gray-300 transition-colors duration-200 shadow-sm"
              title="Login or Register"
            >
              <UserOutlined className="text-xl" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="xl:hidden flex items-center justify-center w-10 h-10 rounded-full border border-gray-300 text-gray-700 bg-white"
            aria-label="Open menu"
            title="Open menu"
          >
            <MenuOutlined className="text-lg" />
          </button>
        </div>
      </div>

      {isNavigating && (
        <div className="h-1 w-full bg-gradient-to-r from-purple-600 to-pink-600 animate-pulse" />
      )}

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 xl:hidden"
              aria-label="Close menu overlay"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.22 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-72 max-w-[85vw] bg-white shadow-2xl border-l border-gray-200 p-5 xl:hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="text-lg font-semibold text-gray-800">
                  Menu
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-9 h-9 rounded-full border border-gray-300 text-gray-700"
                  aria-label="Close menu"
                >
                  <CloseOutlined />
                </button>
              </div>

              <nav className="flex flex-col gap-2">
                {navLinks.map((nav) => (
                  <Link
                    key={`mobile-${nav.name}`}
                    href={nav.href}
                    prefetch
                    className={`px-3 py-2 rounded-lg text-base font-medium ${
                      pathname === nav.href
                        ? "bg-purple-50 text-purple-700"
                        : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {nav.name}
                  </Link>
                ))}
              </nav>

              <button
                type="button"
                onClick={() => {
                  setIsMealPlanModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="mt-5 w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium"
              >
                <CalendarOutlined />
                Meal Planning Calendar
              </button>
            </motion.aside>
          </>
        )}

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

