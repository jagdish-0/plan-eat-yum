// Conservative matching: related ingredients are not automatically substitutes.
const aliases = {
  eggs: 'egg', onions: 'onion', tomatoes: 'tomato', potatoes: 'potato',
  carrots: 'carrot', lemons: 'lemon', limes: 'lime', peas: 'pea',
  'garlic cloves': 'garlic', 'garlic clove': 'garlic', 'fresh ginger': 'ginger',
  'coriander leaves': 'cilantro', 'fresh coriander': 'cilantro',
  'spring onions': 'spring onion', 'green onions': 'spring onion',
  'chick peas': 'chickpea', chickpeas: 'chickpea', 'garbanzo beans': 'chickpea',
  'aubergine': 'eggplant', 'aubergines': 'eggplant', 'brinjal': 'eggplant',
  'courgette': 'zucchini', 'plain flour': 'all purpose flour',
};

export function normalizeIngredient(value = '') {
  const name = String(value).toLowerCase().replace(/[-_]/g, ' ')
    .replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim();
  return aliases[name] || name;
}

export function parsePantry(value) {
  return [...new Set(String(value).split(/[,;\n]/).map(normalizeIngredient).filter(Boolean))].slice(0, 30);
}

export function matchPantry(ingredients, pantry) {
  const available = pantry.map(item => typeof item === 'string' ? { name: item } : item);
  const used = [], missing = [], uncertain = [];
  const stock = new Map();
  for (const item of available) {
    const name = normalizeIngredient(item.name);
    const amount = parseMeasure(item.measure || `${item.quantity ?? ''} ${item.unit || ''}`);
    if (amount) { const key = `${name}:${amount.unit}`; stock.set(key, (stock.get(key) || 0) + amount.quantity); }
  }
  for (const ingredient of ingredients) {
    const name = normalizeIngredient(ingredient.name);
    if (!available.some(item => normalizeIngredient(item.name) === name)) { missing.push(ingredient); continue; }
    const required = parseMeasure(ingredient.measure || `${ingredient.quantity ?? ''} ${ingredient.unit || ''}`);
    const key = required && `${name}:${required.unit}`;
    if (!required || !stock.has(key)) { used.push(ingredient); uncertain.push(ingredient); continue; }
    const have = stock.get(key);
    stock.set(key, Math.max(0, have - required.quantity));
    if (have + 0.0001 < required.quantity) missing.push({ ...ingredient, measure: `${Number((required.quantity - have).toFixed(3))} ${required.unit}`, shortage: true });
    else used.push(ingredient);
  }
  return { used, missing, uncertain, quantitiesVerified: !missing.length && !uncertain.length && ingredients.length > 0, allIngredientsPresent: missing.length === 0 && ingredients.length > 0 };
}

const units = { g: ['g', 1], gram: ['g', 1], grams: ['g', 1], kg: ['g', 1000], kilogram: ['g', 1000], kilograms: ['g', 1000], ml: ['ml', 1], l: ['ml', 1000], litre: ['ml', 1000], litres: ['ml', 1000], tsp: ['ml', 5], teaspoon: ['ml', 5], teaspoons: ['ml', 5], tbsp: ['ml', 15], tablespoon: ['ml', 15], tablespoons: ['ml', 15], cup: ['ml', 240], cups: ['ml', 240], count: ['count', 1], piece: ['count', 1], pieces: ['count', 1], clove: ['count', 1], cloves: ['count', 1], '': ['count', 1] };
export function parseMeasure(value = '') {
  const text = String(value).trim().toLowerCase().replace(/½/g, ' 1/2').replace(/¼/g, ' 1/4').replace(/¾/g, ' 3/4').trim();
  const match = text.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s*([a-z]*)$/);
  if (!match || !units[match[2]]) return null;
  const amount = match[1].split(/\s+/).reduce((sum, part) => { const [a,b] = part.split('/').map(Number); return sum + (b === undefined ? a : a/b); }, 0);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return { quantity: amount * units[match[2]][1], unit: units[match[2]][0] };
}

export function transformMeal(meal, pantry = []) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = (meal[`strIngredient${i}`] || '').trim();
    if (name) ingredients.push({ name, measure: (meal[`strMeasure${i}`] || '').trim() });
  }
  return {
    id: meal.idMeal, name: meal.strMeal, image: meal.strMealThumb,
    area: meal.strArea || '', category: meal.strCategory || '',
    instructions: meal.strInstructions || '',
    steps: (meal.strInstructions || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean),
    ingredients, source: 'TheMealDB', sourceUrl: meal.strSource || '',
    ...matchPantry(ingredients, pantry),
  };
}
