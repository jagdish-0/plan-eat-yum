'use client';
import Link from 'next/link';
export default function MealPlanModal({ isOpen = true, onClose }) {
  if (!isOpen) return null;
  return <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6"><section role="dialog" aria-modal="true" aria-label="Meal planner" className="bg-white rounded-2xl p-8 max-w-md text-gray-900"><h2 className="text-2xl font-bold">Your optional meal planner</h2><p className="my-4">Choose meals, set portions and track calories in one calendar.</p><Link className="inline-block bg-green-800 text-white rounded-lg p-3" href="/mealplan" onClick={onClose}>Open calendar</Link><button className="ml-5" onClick={onClose}>Close</button></section></div>;
}
