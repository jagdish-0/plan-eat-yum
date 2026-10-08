import { ingredientGrams, nutrientsPer100g, summarizeNutrition, chooseFood } from './nutrition.mjs';

const cache = new Map();
const queries = { rice: 'Rice white long grain raw', onion: 'Onions raw', tomato: 'Tomatoes red ripe raw', potato: 'Potatoes raw', egg: 'Egg whole raw fresh', garlic: 'Garlic raw', ginger: 'Ginger root raw', salt: 'Salt table', water: 'Water tap drinking', atta: 'Wheat flour whole grain', 'olive oil': 'Oil olive', 'vegetable oil': 'Oil vegetable', 'cumin seeds': 'Spices cumin seed', turmeric: 'Spices turmeric ground' };
async function lookup(query, signal) {
  const saved = cache.get(query);
  if (saved && saved.expires > Date.now()) return saved.food;
  const response = await fetch('https://api.nal.usda.gov/fdc/v1/foods/search', {
    method:'POST', headers:{'Content-Type':'application/json','X-Api-Key':process.env.USDA_API_KEY || 'DEMO_KEY'},
    body:JSON.stringify({ query, dataType:['SR Legacy','Foundation'], pageSize:20 }), signal, cache:'no-store',
  });
  if (!response.ok) throw Error('Nutrition provider unavailable');
  const data = await response.json();
  const food = chooseFood(data.foods || [], query);
  if (cache.size > 500) cache.clear();
  cache.set(query,{food,expires:Date.now()+86400000});
  return food;
}

export async function estimateNutrition(recipe) {
  const signal = AbortSignal.timeout(18000);
  const items = [];
  // Bounded concurrency and one overall deadline; nutrition failure never discards a recipe.
  for (let offset=0;offset<recipe.ingredients.length;offset+=5) {
    items.push(...await Promise.all(recipe.ingredients.slice(offset,offset+5).map(async item => {
      const weight = ingredientGrams(item);
      const base = {name:item.name,measure:item.measure,grams:weight?.grams ?? null,estimatedWeight:weight?.estimated || false};
      if (!weight) return {...base,reason:'Weight in grams unavailable'};
      try {
        const food = await lookup(queries[item.name.trim().toLowerCase()] || item.name,signal);
        if (!food) return {...base,reason:'No sufficiently close USDA match'};
        const per100 = nutrientsPer100g(food);
        return {...base,fdcId:food.fdcId,description:food.description,nutrients:Object.fromEntries(Object.entries(per100).map(([key,value])=>[key,value == null ? null : value*weight.grams/100]))};
      } catch { return {...base,reason:'Nutrition service unavailable or quota reached'}; }
    })));
  }
  return summarizeNutrition(items,recipe.servings);
}
