import { parseMeasure } from './pantry.mjs';

export function ingredientGrams(item) {
  const amount = parseMeasure(item.measure);
  if (amount?.unit === 'g') return { grams: amount.quantity, estimated: false };
  if (Number.isFinite(item.estimatedGrams) && item.estimatedGrams > 0 && item.estimatedGrams <= 100000) return { grams: item.estimatedGrams, estimated: true };
  return null;
}

export function nutrientsPer100g(food) {
  const nutrients = food.foodNutrients || [];
  const find = ids => {
    for (const id of ids) {
      const row = nutrients.find(n => Number(n.nutrientId ?? n.nutrient?.id) === id);
      const value = row?.value ?? row?.amount;
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return value;
    }
    return null;
  };
  return { kcal: find([1008, 2048, 2047]), protein: find([1003]), carbs: find([1005]), fat: find([1004]) };
}

export function summarizeNutrition(items, servings) {
  const known = items.filter(item => item.nutrients?.kcal != null);
  const totals = {}, partialPerServing = {}, coverage = {};
  for (const key of ['kcal','protein','carbs','fat']) {
    const matched = items.filter(item => item.nutrients?.[key] != null);
    coverage[key] = matched.length;
    partialPerServing[key] = matched.length ? Math.round(matched.reduce((sum,item) => sum+item.nutrients[key],0)/servings*10)/10 : null;
    totals[key] = items.length > 0 && items.every(item => item.nutrients?.[key] != null)
      ? Math.round(items.reduce((sum,item) => sum+item.nutrients[key],0)*10)/10 : null;
  }
  return { source: 'USDA FoodData Central', status: known.length === items.length && items.length ? 'estimated' : known.length ? 'partial' : 'unavailable',
    matched: known.length, count: items.length, items, totals, partialPerServing, coverage,
    perServing: Object.fromEntries(Object.entries(totals).map(([key,value]) => [key,value == null ? null : Math.round(value/servings*10)/10])),
    knownCalories: Math.round(known.reduce((sum,item) => sum+item.nutrients.kcal,0)),
    note: 'Estimated from matched USDA foods and ingredient weights. Check raw/cooked matches below. Volume and count weights may be AI estimates; cooking yield and oil absorption vary.' };
}

// Avoid selecting ready meals or a different preparation simply because they rank first.
export function chooseFood(foods, query) {
  const words = query.toLowerCase().match(/[a-z]+/g) || [];
  const stop = new Set(['fresh','the','and']);
  const required = words.filter(w => !stop.has(w)).map(w => w.replace(/s$/, ''));
  return foods.filter(food => {
    const description = String(food.description || '').toLowerCase();
    const tokens = (description.match(/[a-z]+/g) || []).map(w => w.replace(/s$/, ''));
    return required.every(word => tokens.includes(word)) &&
      !['cooked','fried','canned','dried','powder','salted','sweetened'].some(word => !words.includes(word) && tokens.includes(word.replace(/s$/, '')));
  }).sort((a,b) => a.description.length-b.description.length)[0] || null;
}
