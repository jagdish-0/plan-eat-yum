import { NextResponse } from 'next/server';
import { parsePantry, transformMeal } from '@/lib/pantry.mjs';

const BASE = 'https://www.themealdb.com/api/json/v1/1';
const indianFirst = (a, b) =>
  Number(/^(indian|india)$/i.test(b.area || b.strArea || '')) -
  Number(/^(indian|india)$/i.test(a.area || a.strArea || ''));

async function indianRecipes() {
  let candidates = await meals('filter.php?a=Indian');
  if (!candidates.length) candidates = await meals('filter.php?a=India');
  const details = await Promise.allSettled(candidates.slice(0, 12).map(meal =>
    meals(`lookup.php?i=${encodeURIComponent(meal.idMeal)}`)));
  return details.flatMap(result => result.status === 'fulfilled' ? result.value : []);
}

async function meals(path) {
  const response = await fetch(`${BASE}/${path}`, {
    signal: AbortSignal.timeout(10000), next: { revalidate: 3600 },
  });
  if (!response.ok) throw new Error('Recipe provider unavailable');
  const payload = await response.json();
  return Array.isArray(payload.meals) ? payload.meals.filter(meal => {
    const ingredients = Array.from({ length: 20 }, (_, index) => meal[`strIngredient${index + 1}`] || '');
    const recipeText = [meal.strMeal, meal.strCategory, ...ingredients].join(' ');
    return !/\b(beef|veal|oxtail)\b/i.test(recipeText);
  }) : [];
}

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const id = params.get('id');
  const query = (params.get('q') || '').trim();
  const pantryText = params.get('ingredients') || '';
  if (query.length > 100 || pantryText.length > 600 || (id && !/^\d{1,10}$/.test(id))) {
    return NextResponse.json({ error: 'Please use a shorter search or a valid recipe ID.' }, { status: 400 });
  }
  const pantry = parsePantry(pantryText);
  try {
    if (id) {
      const results = await meals(`lookup.php?i=${encodeURIComponent(id)}`);
      return NextResponse.json({ recipes: results.map(meal => transformMeal(meal, pantry)) });
    }
    if (pantry.length) {
      // The free provider searches one ingredient at a time. Search a bounded sample,
      // then inspect every ingredient in full recipe details; never claim exhaustive results.
      const filters = await Promise.allSettled(pantry.slice(0, 4).map(item =>
        meals(`filter.php?i=${encodeURIComponent(item.replace(/ /g, '_'))}`)));
      if (filters.every(result => result.status === 'rejected')) throw new Error('Provider unavailable');
      const candidates = new Map();
      for (const result of filters) {
        if (result.status === 'fulfilled') for (const meal of result.value) {
          candidates.set(meal.idMeal, (candidates.get(meal.idMeal) || 0) + 1);
        }
      }
      const ids = [...candidates].sort((a, b) => b[1] - a[1]).slice(0, 18).map(([mealId]) => mealId);
      const recipes = [];
      let failedDetails = 0;
      for (let offset = 0; offset < ids.length; offset += 6) {
        const details = await Promise.allSettled(ids.slice(offset, offset + 6).map(mealId => meals(`lookup.php?i=${mealId}`)));
        for (const detail of details) {
          if (detail.status === 'fulfilled') recipes.push(...detail.value.map(meal => transformMeal(meal, pantry)));
          else failedDetails++;
        }
      }
      if (ids.length && !recipes.length && failedDetails) throw new Error('Provider unavailable');
      recipes.sort((a, b) => a.missing.length - b.missing.length || b.used.length - a.used.length);
      return NextResponse.json({ recipes, partial: failedDetails > 0 || filters.some(result => result.status === 'rejected') });
    }
    if (!query) {
      const batches = await Promise.allSettled([
        indianRecipes(),
        ...['paneer', 'dal', 'rice', 'egg'].map(term => meals(`search.php?s=${term}`)),
      ]);
      if (batches.every(batch => batch.status === 'rejected')) throw new Error('Provider unavailable');
      const recipes = new Map();
      for (const [index, batch] of batches.entries()) {
        if (batch.status === 'fulfilled') for (const meal of [...batch.value].sort(indianFirst).slice(0, index === 0 ? 12 : 6)) {
          recipes.set(meal.idMeal, transformMeal(meal));
        }
      }
      return NextResponse.json({ recipes: [...recipes.values()].sort(indianFirst).slice(0, 24), partial: batches.some(batch => batch.status === 'rejected') });
    }
    const results = await meals(`search.php?s=${encodeURIComponent(query)}`);
    return NextResponse.json({ recipes: results.sort(indianFirst).slice(0, 24).map(meal => transformMeal(meal)) });
  } catch {
    return NextResponse.json({ error: 'The recipe service is taking a little longer. Please try again.' }, { status: 502 });
  }
}
