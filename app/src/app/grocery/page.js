"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaShoppingCart, FaMinus, FaPlus, FaTrash } from "react-icons/fa";
import FancySelect from "@/components/ui/FancySelect";
import { BsReceipt, BsCartDash, BsCartCheck } from "react-icons/bs";

const categories = [
  "Vegetables",
  "Fruits",
  "Dairy & Eggs",
  "Non-Veg",
  "Bakery",
  "Pantry",
  "Beverages",
  "Snacks",
];

// Function to automatically detect if a grocery item is vegetarian or non-vegetarian
const detectGroceryCategory = (name, category) => {
  const nonVegKeywords = [
    "chicken",
    "pork",
    "lamb",
    "fish",
    "seafood",
    "shrimp",
    "prawn",
    "crab",
    "lobster",
    "mutton",
    "turkey",
    "duck",
    "meat",
    "bacon",
    "sausage",
    "ham",
    "anchovy",
    "tuna",
    "salmon",
    "cod",
    "tilapia",
    "egg",
    "eggs",
  ];

  // If category is already Non-Veg, it's non-vegetarian
  if (category === "Non-Veg") {
    return "Non-Vegetarian";
  }

  // Check if the name contains non-vegetarian keywords
  const nameLower = name.toLowerCase();
  return nonVegKeywords.some((keyword) => nameLower.includes(keyword))
    ? "Non-Vegetarian"
    : "Vegetarian";
};

// Sample grocery products (in a real app, this would come from a database)
export const initialProducts = [
  {
    id: 1,
    name: "Fresh Tomatoes",
    category: "Vegetables",
    price: 40,
    image: "/grocery-img/tomato.png",
    stock: 50,
    vegCategory: detectGroceryCategory("Fresh Tomatoes", "Vegetables"),
  },
  {
    id: 2,
    name: "Fresh Potatoes",
    category: "Vegetables",
    price: 30,
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500",
    stock: 45,
    vegCategory: detectGroceryCategory("Fresh Potatoes", "Vegetables"),
  },
  {
    id: 3,
    name: "Fresh Onions",
    category: "Vegetables",
    price: 35,
    image: "grocery-img/onion.png",
    stock: 40,
    vegCategory: detectGroceryCategory("Fresh Onions", "Vegetables"),
  },
  {
    id: 4,
    name: "Fresh Apples",
    category: "Fruits",
    price: 180,
    image: "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=500",
    stock: 30,
    vegCategory: detectGroceryCategory("Fresh Apples", "Fruits"),
  },
  {
    id: 5,
    name: "Fresh Bananas",
    category: "Fruits",
    price: 60,
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500",
    stock: 35,
    vegCategory: detectGroceryCategory("Fresh Bananas", "Fruits"),
  },
  {
    id: 6,
    name: "Whole Milk",
    category: "Dairy & Eggs",
    price: 58,
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500",
    stock: 30,
    vegCategory: detectGroceryCategory("Whole Milk", "Dairy & Eggs"),
  },
  {
    id: 7,
    name: "Fresh Eggs (12)",
    category: "Dairy & Eggs",
    price: 90,
    image: "https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=500",
    stock: 25,
    vegCategory: detectGroceryCategory("Fresh Eggs (12)", "Dairy & Eggs"),
  },
  {
    id: 8,
    name: "Chicken Breast",
    category: "Non-Veg",
    price: 220,
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=500",
    stock: 20,
    vegCategory: detectGroceryCategory("Chicken Breast", "Non-Veg"),
  },
  {
    id: 9,
    name: "Fresh Fish",
    category: "Non-Veg",
    price: 350,
    image: "grocery-img/fish.png",
    stock: 15,
    vegCategory: detectGroceryCategory("Fresh Fish", "Non-Veg"),
  },
  {
    id: 10,
    name: "Fresh Bread",
    category: "Bakery",
    price: 35,
    image: "grocery-img/bread.png",
    stock: 20,
    vegCategory: detectGroceryCategory("Fresh Bread", "Bakery"),
  },
  {
    id: 11,
    name: "Pasta",
    category: "Pantry",
    price: 85,
    image: "grocery-img/pasta.png",
    stock: 40,
    vegCategory: detectGroceryCategory("Pasta", "Pantry"),
  },
  {
    id: 12,
    name: "Orange Juice",
    category: "Beverages",
    price: 120,
    image: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=500",
    stock: 35,
    vegCategory: detectGroceryCategory("Orange Juice", "Beverages"),
  },
  {
    id: 13,
    name: "Basmati Rice (1kg)",
    category: "Pantry",
    price: 120,
    image: "grocery-img/rice.png",
    stock: 60,
    vegCategory: detectGroceryCategory("Basmati Rice (1kg)", "Pantry"),
  },
  {
    id: 14,
    name: "Toor Dal (1kg)",
    category: "Pantry",
    price: 140,
    image: "grocery-img/toor-daal.png",
    stock: 55,
    vegCategory: detectGroceryCategory("Toor Dal (1kg)", "Pantry"),
  },
  {
    id: 15,
    name: "Chana Dal (1kg)",
    category: "Pantry",
    price: 110,
    image: "grocery-img/chana-dal.png",
    stock: 50,
    vegCategory: detectGroceryCategory("Chana Dal (1kg)", "Pantry"),
  },
  {
    id: 16,
    name: "Refined Sunflower Oil (1L)",
    category: "Pantry",
    price: 150,
    image: "grocery-img/sunflower-oil.png",
    stock: 45,
    vegCategory: detectGroceryCategory("Refined Sunflower Oil (1L)", "Pantry"),
  },
  {
    id: 17,
    name: "Wheat Flour (5kg)",
    category: "Pantry",
    price: 230,
    image: "grocery-img/wheat-flour.png",
    stock: 40,
    vegCategory: detectGroceryCategory("Wheat Flour (5kg)", "Pantry"),
  },
  {
    id: 18,
    name: "Sugar (1kg)",
    category: "Pantry",
    price: 45,
    image: "grocery-img/sugar.png",
    stock: 80,
    vegCategory: detectGroceryCategory("Sugar (1kg)", "Pantry"),
  },
  {
    id: 19,
    name: "Salt (1kg)",
    category: "Pantry",
    price: 28,
    image: "grocery-img/salt.png",
    stock: 100,
    vegCategory: detectGroceryCategory("Tata Salt (1kg)", "Pantry"),
  },
  {
    id: 20,
    name: "Cumin Seeds (Jeera) 200g",
    category: "Spices",
    price: 70,
    image: "grocery-img/cumin-seeds.png",
    stock: 50,
    vegCategory: detectGroceryCategory("Cumin Seeds (Jeera) 200g", "Spices"),
  },
  {
    id: 21,
    name: "Turmeric Powder 200g",
    category: "Spices",
    price: 55,
    image: "grocery-img/turmeric-powder.png",
    stock: 60,
    vegCategory: detectGroceryCategory("Turmeric Powder 200g", "Spices"),
  },
  {
    id: 22,
    name: "Red Chilli Powder 200g",
    category: "Spices",
    price: 75,
    image: "grocery-img/redchilli-powder.png",
    stock: 50,
    vegCategory: detectGroceryCategory("Red Chilli Powder 200g", "Spices"),
  },
  {
    id: 23,
    name: "Garam Masala 100g",
    category: "Spices",
    price: 90,
    image: "grocery-img/garam-masala.png",
    stock: 40,
    vegCategory: detectGroceryCategory("Garam Masala 100g", "Spices"),
  },
  {
    id: 24,
    name: "Parle-G Biscuits (Pack of 10)",
    category: "Snacks",
    price: 60,
    image: "grocery-img/parle-g.png",
    stock: 70,
    vegCategory: detectGroceryCategory(
      "Parle-G Biscuits (Pack of 10)",
      "Snacks"
    ),
  },
  {
    id: 25,
    name: "Lays Potato Chips (Family Pack)",
    category: "Snacks",
    price: 85,
    image: "grocery-img/lays.png",
    stock: 35,
    vegCategory: detectGroceryCategory(
      "Lays Potato Chips (Family Pack)",
      "Snacks"
    ),
  },
  {
    id: 26,
    name: "Britannia Bread",
    category: "Bakery",
    price: 45,
    image:
      "https://images.pexels.com/photos/2434/bread-food-healthy-breakfast.jpg?auto=compress&cs=tinysrgb&w=500",
    stock: 30,
    vegCategory: detectGroceryCategory("Britannia Bread", "Bakery"),
  },
  {
    id: 27,
    name: "Maggi Noodles (Pack of 6)",
    category: "Pantry",
    price: 75,
    image: "grocery-img/maggi.png",
    stock: 60,
    vegCategory: detectGroceryCategory("Maggi Noodles (Pack of 6)", "Pantry"),
  },
  {
    id: 28,
    name: "Coca-Cola (1.25L)",
    category: "Beverages",
    price: 70,
    image: "grocery-img/coca-cola.png",
    stock: 45,
    vegCategory: detectGroceryCategory("Coca-Cola (1.25L)", "Beverages"),
  },
  {
    id: 29,
    name: "Tata Tea Gold (250g)",
    category: "Beverages",
    price: 145,
    image: "grocery-img/tea.png",
    stock: 40,
    vegCategory: detectGroceryCategory("Tata Tea Gold (250g)", "Beverages"),
  },

  {
    id: 33,
    name: "Amul Butter (100g)",
    category: "Dairy & Eggs",
    price: 65,
    image: "grocery-img/butter.png",
    stock: 50,
    vegCategory: detectGroceryCategory("Amul Butter (100g)", "Dairy & Eggs"),
  },
  {
    id: 34,
    name: "Paneer (200g)",
    category: "Dairy & Eggs",
    price: 85,
    image: "grocery-img/paneer.png",
    stock: 25,
    vegCategory: detectGroceryCategory("Paneer (200g)", "Dairy & Eggs"),
  },
  {
    id: 35,
    name: "Mangoes (1kg)",
    category: "Fruits",
    price: 140,
    image: "grocery-img/mango.png",
    stock: 35,
    vegCategory: detectGroceryCategory("Mangoes (1kg)", "Fruits"),
  },
  {
    id: 36,
    name: "Coriander Leaves (100g)",
    category: "Vegetables",
    price: 15,
    image: "grocery-img/coriander-leaves.png",
    stock: 60,
    vegCategory: detectGroceryCategory("Coriander Leaves (100g)", "Vegetables"),
  },
  {
    id: 37,
    name: "Green Chillies (100g)",
    category: "Vegetables",
    price: 12,
    image: "grocery-img/green-chilli.png",
    stock: 50,
    vegCategory: detectGroceryCategory("Green Chillies (100g)", "Vegetables"),
  },
  {
    id: 38,
    name: "Coconut (1pc)",
    category: "Fruits",
    price: 35,
    image: "grocery-img/coconut.png",
    stock: 40,
    vegCategory: detectGroceryCategory("Coconut (1pc)", "Fruits"),
  },
  {
    id: 39,
    name: "Bournvita (500g)",
    category: "Beverages",
    price: 240,
    image: "grocery-img/bournvita.png",
    stock: 30,
    vegCategory: detectGroceryCategory("Bournvita (500g)", "Beverages"),
  },
  {
    id: 40,
    name: "Good Day Cookies (Pack of 4)",
    category: "Snacks",
    price: 95,
    image: "grocery-img/good-day.png",
    stock: 35,
    vegCategory: detectGroceryCategory(
      "Good Day Cookies (Pack of 4)",
      "Snacks"
    ),
  },
];

export default function GroceryPage() {
  const router = useRouter();
  const [products] = useState(initialProducts);
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedVegCategory, setSelectedVegCategory] = useState("all");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [recipeBasedItems, setRecipeBasedItems] = useState([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem("groceryCart");
      if (savedCart) {
        try {
          const cartData = JSON.parse(savedCart);
          setCart(cartData);

          // Separate recipe-based items from regular items
          const recipeItems = cartData.filter(
            (item) =>
              item.id.toString().startsWith("custom-") ||
              item.category === "Other (Recipe Ingredient)"
          );
          setRecipeBasedItems(recipeItems);
        } catch (e) {
          console.error("Failed to parse cart from local storage", e);
          setCart([]);
        }
      }
    }
    localStorage.removeItem("recipeIngredients");
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && cart.length > 0) {
      localStorage.setItem("groceryCart", JSON.stringify(cart));
    } else if (typeof window !== "undefined" && cart.length === 0) {
      localStorage.removeItem("groceryCart");
    }
  }, [cart]);

  const filteredProducts = products.filter((product) => {
    const categoryMatch =
      selectedCategory === "all" || product.category === selectedCategory;
    const vegCategoryMatch =
      selectedVegCategory === "all" ||
      product.vegCategory === selectedVegCategory;
    return categoryMatch && vegCategoryMatch;
  });

  const addItemToCart = (itemToAdd) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === itemToAdd.id);
      if (existingItem) {
        if (
          typeof existingItem.id === "string" &&
          existingItem.id.startsWith("custom-")
        ) {
          return prevCart;
        } else {
          return prevCart.map((item) =>
            item.id === itemToAdd.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
      }
      return [...prevCart, { ...itemToAdd, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId, change) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === productId) {
            const newQuantity = item.quantity + change;
            return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const getTotalItems = () =>
    cart.reduce((sum, item) => sum + item.quantity, 0);
  const getTotalPrice = () =>
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const getItemQuantity = (productId) => {
    const item = cart.find((ci) => ci.id === productId);
    return item ? item.quantity : 0;
  };

  // New function to clear the entire cart
  const clearCart = () => {
    setCart([]); // Set cart state to an empty array
    if (typeof window !== "undefined") {
      localStorage.removeItem("groceryCart"); // Remove cart from local storage
    }
    // Optionally close the cart modal after clearing
    // setIsCartOpen(false);
  };

  const handleSplitBill = () => {
    if (typeof window !== "undefined") {
      // Set a short-lived flag so Expense Splitter knows to prefill from grocery total
      localStorage.setItem("prefillExpenseFromGrocery", "1");
    }
    setIsCartOpen(false);
    router.push("/ExpenseSplitter?applyGroceryTotal=1");
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Recipe-Based Shopping Section */}
        {recipeBasedItems.length > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-green-800 mb-4 flex items-center gap-2">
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Recipe Ingredients in Your Cart
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recipeBasedItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-lg p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">{item.name}</h3>
                      <p className="text-sm text-gray-600">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">
                        ₹{item.price * item.quantity}
                      </p>
                      {item.price === 0 && (
                        <p className="text-xs text-orange-600">
                          Price to be set
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-green-200">
              <div className="flex justify-between items-center">
                <span className="font-medium text-green-800">
                  Recipe Items Total:
                </span>
                <span className="font-bold text-green-700">
                  ₹
                  {recipeBasedItems
                    .reduce((sum, item) => sum + item.price * item.quantity, 0)
                    .toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 flex flex-col md:flex-row gap-4 items-end">
          <FancySelect
            label="Category"
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={[
              { value: "all", label: "All Categories" },
              ...categories.map((c) => ({ value: c, label: c })),
            ]}
          />
          <FancySelect
            label="Diet Type"
            value={selectedVegCategory}
            onChange={setSelectedVegCategory}
            options={[
              { value: "all", label: "All Types" },
              { value: "Vegetarian", label: "Vegetarian" },
              { value: "Non-Vegetarian", label: "Non-Vegetarian" },
            ]}
          />
          <div className="md:ml-auto">
            <button
              onClick={() => setIsCartOpen(true)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium shadow-sm transition-colors ${
                getTotalItems() > 0
                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                  : "bg-gray-200 text-gray-600 hover:bg-gray-300"
              }`}
              aria-label="Open cart"
            >
              <BsCartCheck
                className={`${
                  getTotalItems() > 0 ? "text-white" : "text-gray-600"
                }`}
              />
              <span>
                {getTotalItems() > 0 ? `Buy (${getTotalItems()})` : "Buy"}
              </span>
            </button>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow-md overflow-hidden"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {product.name}
                  </h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      product.vegCategory === "Vegetarian"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {product.vegCategory === "Vegetarian"
                      ? "🥬 Veg"
                      : "🍖 Non-Veg"}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-2">{product.category}</p>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-blue-600">
                    ₹{product.price}
                  </span>
                  {getItemQuantity(product.id) > 0 ? (
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => updateQuantity(product.id, -1)}
                        className="w-9 h-9 flex items-center justify-center rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
                        aria-label="Decrease quantity"
                      >
                        <FaMinus />
                      </button>
                      <span className="min-w-[2ch] text-center font-semibold">
                        {getItemQuantity(product.id)}
                      </span>
                      <button
                        onClick={() => updateQuantity(product.id, 1)}
                        className="w-9 h-9 flex items-center justify-center rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
                        aria-label="Increase quantity"
                      >
                        <FaPlus />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addItemToCart(product)}
                      className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
                    >
                      Add to Cart
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Shopping Cart Modal */}
        {isCartOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Shopping Cart</h2>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    aria-label="Close cart"
                    className="w-10 h-10 flex items-center justify-center rounded-full text-2xl text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-transform duration-200 ease-out hover:scale-110 hover:rotate-90"
                  >
                    ×
                  </button>
                </div>
                {cart.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">
                    Your cart is empty
                  </p>
                ) : (
                  <>
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between border-b pb-4"
                        >
                          <div className="flex items-center space-x-4">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-16 h-16 object-cover rounded-md"
                            />
                            <div>
                              <h3 className="font-semibold">{item.name}</h3>
                              <p className="text-gray-500">₹{item.price}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => updateQuantity(item.id, -1)}
                                className="text-gray-500 hover:text-gray-700"
                              >
                                <FaMinus />
                              </button>
                              <span>{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, 1)}
                                className="text-gray-500 hover:text-gray-700"
                              >
                                <FaPlus />
                              </button>
                            </div>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 border-t pt-4">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-semibold">Total:</span>
                        <span className="text-xl font-bold text-blue-600">
                          ₹{getTotalPrice().toFixed(2)}
                        </span>
                      </div>
                      {/* New "Remove All Items" button */}
                      <div className="max-w-sm mx-auto w-full">
                        <button
                          onClick={handleSplitBill}
                          className="w-full mb-2 px-4 py-3 rounded-lg bg-emerald-600 text-white font-medium shadow-sm hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                        >
                          <BsReceipt className="text-white" />
                          <span>Split this bill</span>
                        </button>
                        <button
                          onClick={clearCart}
                          className="w-full mb-2 px-4 py-3 rounded-lg border border-red-300 text-red-600 bg-white hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                        >
                          <BsCartDash className="text-red-600" />
                          <span>Remove All Items</span>
                        </button>
                        <button
                          onClick={() => {
                            // Handle checkout
                            alert("Proceeding to checkout...");
                          }}
                          className="w-full px-4 py-3 rounded-lg bg-indigo-600 text-white font-medium shadow-sm hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                        >
                          <BsCartCheck className="text-white" />
                          <span>Proceed to Checkout</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
