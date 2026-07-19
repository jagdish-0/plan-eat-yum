"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function ExpenseSplitter() {
  const searchParams = useSearchParams();
  const [totalAmount, setTotalAmount] = useState("");
  const [numberOfPeople, setNumberOfPeople] = useState("");
  const [peoplePayingNow, setPeoplePayingNow] = useState("");
  const [splitMode, setSplitMode] = useState("all-now");
  const [result, setResult] = useState(null);
  const [validationMessage, setValidationMessage] = useState("");
  const [currency, setCurrency] = useState("₹");
  const [isCalculating, setIsCalculating] = useState(false);
  const [groceryTotal, setGroceryTotal] = useState(0);

  // Load grocery cart total from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem("groceryCart");
      if (savedCart) {
        try {
          const cart = JSON.parse(savedCart);
          const total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0,
          );
          setGroceryTotal(total);
        } catch (e) {
          console.error("Failed to parse grocery cart", e);
        }
      }
    }
  }, []);

  // If navigated with intent to prefill from grocery, auto-apply once
  useEffect(() => {
    const shouldApply = searchParams?.get("applyGroceryTotal") === "1";
    if (typeof window !== "undefined") {
      const flag = localStorage.getItem("prefillExpenseFromGrocery");
      if ((shouldApply || flag === "1") && groceryTotal > 0) {
        setTotalAmount(groceryTotal.toString());
        // One-shot flag; remove to avoid future auto-fills
        localStorage.removeItem("prefillExpenseFromGrocery");
      }
    }
  }, [searchParams, groceryTotal]);

  const handleSplit = () => {
    setIsCalculating(true);
    setValidationMessage("");
    const total = parseFloat(totalAmount);
    const people = parseInt(numberOfPeople);
    const payersNowRaw = parseInt(peoplePayingNow);
    const payersNow =
      splitMode === "all-now"
        ? people
        : !isNaN(payersNowRaw)
          ? payersNowRaw
          : NaN;

    if (isNaN(total) || total <= 0) {
      setResult(null);
      setValidationMessage("Please enter a valid total amount greater than 0.");
      setIsCalculating(false);
      return;
    }

    if (isNaN(people) || people <= 0) {
      setResult(null);
      setValidationMessage("Please enter a valid total number of people.");
      setIsCalculating(false);
      return;
    }

    if (splitMode === "paying-now") {
      if (isNaN(payersNow) || payersNow <= 0) {
        setResult(null);
        setValidationMessage("Please enter how many people are paying now.");
        setIsCalculating(false);
        return;
      }

      if (payersNow > people) {
        setResult(null);
        setValidationMessage(
          "People paying now cannot be greater than total people.",
        );
        setIsCalculating(false);
        return;
      }
    }

    if (!isNaN(total) && !isNaN(people) && people !== 0 && !isNaN(payersNow)) {
      const amountPerPerson = total / people;
      const amountPerPayingPerson = total / payersNow;
      const remainingPeople = Math.max(people - payersNow, 0);
      const pendingAmount = amountPerPerson * remainingPeople;
      const advancePerPayingPerson = Math.max(
        amountPerPayingPerson - amountPerPerson,
        0,
      );

      setTimeout(() => {
        setResult({
          mode: splitMode,
          total,
          people,
          payersNow,
          remainingPeople,
          amountPerPerson,
          amountPerPayingPerson,
          pendingAmount,
          advancePerPayingPerson,
        });
        setIsCalculating(false);
      }, 800);
    } else {
      setResult(null);
      setIsCalculating(false);
    }
  };

  const useGroceryTotal = () => {
    setTotalAmount(groceryTotal.toString());
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Split It Easy
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Effortless expense sharing for groups. Split bills, calculate tips,
            and settle up with friends in seconds.
          </p>
        </motion.div>

        {/* Calculator Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-md mx-auto"
        >
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="space-y-6">
              {/* Grocery Cart Integration */}
              {groceryTotal > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-green-50 border border-green-200 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-green-800">
                        Grocery Cart Total
                      </h3>
                      <p className="text-2xl font-bold text-green-700">
                        {currency}
                        {groceryTotal.toFixed(2)}
                      </p>
                    </div>
                    <button
                      onClick={useGroceryTotal}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      Use This Amount
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Total Amount Input */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Total Amount
                  </div>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">{currency}</span>
                  </div>
                  <input
                    type="number"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    className="block w-full pl-8 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="0.00"
                  />
                </div>
              </motion.div>

              {/* Number of People Input */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                    Number of People
                  </div>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg
                      className="h-5 w-5 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                  </div>
                  <input
                    type="number"
                    value={numberOfPeople}
                    onChange={(e) => setNumberOfPeople(e.target.value)}
                    className="block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="Enter number of people"
                  />
                </div>
              </motion.div>

              {/* Split Mode */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Split Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSplitMode("all-now")}
                    className={`px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                      splitMode === "all-now"
                        ? "border-purple-500 bg-purple-50 text-purple-700"
                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Split Among Everyone
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitMode("paying-now")}
                    className={`px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                      splitMode === "paying-now"
                        ? "border-purple-500 bg-purple-50 text-purple-700"
                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Only Some Pay Now
                  </button>
                </div>
              </motion.div>

              {/* People Paying Now Input */}
              <AnimatePresence>
                {splitMode === "paying-now" && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <svg
                          className="w-5 h-5 text-purple-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        People Paying Right Now
                      </div>
                    </label>
                    <input
                      type="number"
                      value={peoplePayingNow}
                      onChange={(e) => setPeoplePayingNow(e.target.value)}
                      className="block w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="Example: 2"
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      Remaining people can settle their equal share later.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {validationMessage && (
                <p className="text-sm text-red-600">{validationMessage}</p>
              )}

              {/* Split Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSplit}
                className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:opacity-90 transition-opacity shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                {isCalculating ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Calculating...
                  </>
                ) : (
                  <>
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                    Split Expense
                  </>
                )}
              </motion.button>

              {/* Result */}
              <AnimatePresence>
                {result !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="mt-6 p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-1">
                        Fair Share per Person
                      </p>
                      <motion.p
                        initial={{ scale: 0.5 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="text-3xl font-bold text-gray-900"
                      >
                        {currency}
                        {result.amountPerPerson.toFixed(2)}
                      </motion.p>

                      <div className="mt-4 text-left space-y-2 text-sm text-gray-700">
                        <p>
                          Paying now:{" "}
                          <span className="font-semibold">
                            {result.payersNow}
                          </span>
                        </p>
                        <p>
                          Remaining:{" "}
                          <span className="font-semibold">
                            {result.remainingPeople}
                          </span>
                        </p>
                        <p>
                          Immediate payment per current payer: {currency}
                          <span className="font-semibold">
                            {result.amountPerPayingPerson.toFixed(2)}
                          </span>
                        </p>
                        {result.mode === "paying-now" && (
                          <>
                            <p>
                              Pending amount from remaining people: {currency}
                              <span className="font-semibold">
                                {result.pendingAmount.toFixed(2)}
                              </span>
                            </p>
                            <p>
                              Extra paid now per current payer: {currency}
                              <span className="font-semibold">
                                {result.advancePerPayingPerson.toFixed(2)}
                              </span>
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8 text-center"
          >
            <div className="inline-block px-6 py-3 bg-gray-100 rounded-full">
              <p className="text-gray-600 text-sm flex items-center gap-2">
                <span className="text-xl">💡</span>
                Tip: Add a 10-15% tip for great service!
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
