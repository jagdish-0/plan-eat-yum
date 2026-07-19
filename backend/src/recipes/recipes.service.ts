import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import axios from 'axios';
import { RecipeDocument } from './recipe.schema';

const MEALDB_BASE = 'https://www.themealdb.com/api/json/v1/1';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const VEG_CATEGORIES = new Set([
  'Vegetarian',
  'Vegan',
  'Dessert',
  'Pasta',
  'Starter',
  'Side',
  'Breakfast',
  'Miscellaneous',
]);
const NON_VEG_ALLOWED_KEYWORDS = [
  'chicken',
  'egg',
  'eggs',
  'omelette',
  'omelet',
  'omlette',
];
const NON_VEG_BLOCKED_KEYWORDS = [
  'beef',
  'pork',
  'lamb',
  'mutton',
  'goat',
  'ham',
  'bacon',
];

type DietType = 'Vegetarian' | 'Non-Vegetarian';
const NON_VEG_ALLOWED_REGEX = /\b(chicken|eggs?|omelette|omelet|omlette)\b/i;

@Injectable()
export class RecipesService {
  constructor(
    @InjectModel('Recipe') private readonly recipeModel: Model<RecipeDocument>,
  ) {}

  // ─── Calorie estimator ────────────────────────────────────────────────────

  private isVegetarianCategory(category = ''): boolean {
    return VEG_CATEGORIES.has(category);
  }

  private containsAny(text: string, list: string[]): boolean {
    return list.some((item) => text.includes(item));
  }

  private hasAllowedNonVegKeywords(text: string): boolean {
    return NON_VEG_ALLOWED_REGEX.test(text || '');
  }

  private toRecipeText(recipe: {
    name?: string;
    category?: string;
    instructions?: string;
    ingredients?: string[];
  }): string {
    return [
      recipe.name || '',
      recipe.category || '',
      recipe.instructions || '',
      ...(Array.isArray(recipe.ingredients) ? recipe.ingredients : []),
    ]
      .join(' ')
      .toLowerCase();
  }

  private isAllowedRecipe(recipe: {
    name?: string;
    category?: string;
    instructions?: string;
    ingredients?: string[];
  }): boolean {
    if (!recipe) return false;
    const text = this.toRecipeText(recipe);
    if (this.containsAny(text, NON_VEG_BLOCKED_KEYWORDS)) return false;

    if (this.hasAllowedNonVegKeywords(text)) return true;

    const category = recipe.category || '';
    return this.isVegetarianCategory(category);
  }

  private getDietType(recipe: {
    name?: string;
    category?: string;
    instructions?: string;
    ingredients?: string[];
  }): DietType {
    const text = this.toRecipeText(recipe);
    // Egg/chicken dishes should always be labeled non-veg.
    if (this.hasAllowedNonVegKeywords(text)) {
      return 'Non-Vegetarian';
    }
    return this.isVegetarianCategory(recipe.category || '')
      ? 'Vegetarian'
      : 'Non-Vegetarian';
  }

  private sortVegFirst<T extends {
    category?: string;
    dietType?: DietType;
    area?: string;
  }>(
    recipes: T[],
  ): T[] {
    return [...recipes].sort((a, b) => {
      const aIndian = (a.area || '').toLowerCase() === 'indian';
      const bIndian = (b.area || '').toLowerCase() === 'indian';
      if (aIndian !== bIndian) return aIndian ? -1 : 1;

      const aVeg =
        (a.dietType && a.dietType === 'Vegetarian') ||
        this.isVegetarianCategory(a.category || '');
      const bVeg =
        (b.dietType && b.dietType === 'Vegetarian') ||
        this.isVegetarianCategory(b.category || '');
      if (aVeg === bVeg) return 0;
      return aVeg ? -1 : 1;
    });
  }

  private estimateCalories(meal: {
    name: string;
    category: string;
    instructions: string;
    ingredients: string[];
  }): number {
    const text = [
      meal.name,
      meal.category,
      meal.instructions,
      ...meal.ingredients,
    ]
      .join(' ')
      .toLowerCase();

    const meatCategories = ['beef', 'chicken', 'lamb', 'pork', 'seafood', 'meat'];
    const isMeat = meatCategories.some((c) => meal.category.toLowerCase().includes(c));
    let calories = isMeat ? 320 : 250;

    if (/fried|biryani|burger|pizza/.test(text)) calories += 120;
    if (/rice|noodle|potato|pasta|bread/.test(text)) calories += 70;
    if (/butter|cream|cheese|ghee|coconut milk/.test(text)) calories += 80;
    if (/chickpea|lentil|bean|dal/.test(text)) calories += 40;
    if (/salad|soup|broth/.test(text)) calories -= 70;

    return Math.min(900, Math.max(120, Math.round(calories)));
  }

  // ─── TheMealDB transformer ─────────────────────────────────────────────────

  private transformMeal(m: Record<string, string>) {
    const ingredients: string[] = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = (m[`strIngredient${i}`] || '').trim();
      const measure = (m[`strMeasure${i}`] || '').trim();
      if (ingredient) {
        ingredients.push(measure ? `${measure} ${ingredient}` : ingredient);
      }
    }

    const partial = {
      name: m.strMeal || '',
      category: m.strCategory || '',
      instructions: m.strInstructions || '',
      ingredients,
    };

    return {
      mealId: m.idMeal,
      name: partial.name,
      category: partial.category,
      dietType: this.getDietType(partial),
      area: m.strArea || '',
      instructions: partial.instructions,
      image: m.strMealThumb || '',
      ingredients,
      estimatedCalories: this.estimateCalories(partial),
      cachedAt: new Date(),
    };
  }

  // ─── Cache helpers ─────────────────────────────────────────────────────────

  private isFreshCache(doc: RecipeDocument): boolean {
    return Date.now() - new Date(doc.cachedAt).getTime() < CACHE_TTL_MS;
  }

  private async upsertToCache(data: ReturnType<typeof this.transformMeal>) {
    await this.recipeModel.findOneAndUpdate(
      { mealId: data.mealId },
      data,
      { upsert: true, new: true },
    );
  }

  // ─── Public API methods ────────────────────────────────────────────────────

  async search(query: string) {
    if (!query || !query.trim()) return [];

    const { data } = await axios.get(
      `${MEALDB_BASE}/search.php?s=${encodeURIComponent(query.trim())}`,
    );
    const meals: Record<string, string>[] = data.meals || [];

    const transformed = meals
      .map((m) => this.transformMeal(m))
      .filter((meal) => this.isAllowedRecipe(meal));
    // cache in background
    for (const meal of transformed) {
      this.upsertToCache(meal).catch(() => null);
    }
    return this.sortVegFirst(transformed);
  }

  async getCategories() {
    const { data } = await axios.get(`${MEALDB_BASE}/categories.php`);
    const mapped = (data.categories || []).map((c: Record<string, string>) => ({
      id: c.idCategory,
      name: c.strCategory,
      image: c.strCategoryThumb,
      description: c.strCategoryDescription,
    }));

    const filtered = mapped.filter((c: { name: string }) => {
      if (this.isVegetarianCategory(c.name)) return true;
      const lower = c.name.toLowerCase();
      if (this.containsAny(lower, NON_VEG_BLOCKED_KEYWORDS)) return false;
      return this.containsAny(lower, NON_VEG_ALLOWED_KEYWORDS);
    });

    return filtered.sort((a: { name: string }, b: { name: string }) => {
      const aVeg = this.isVegetarianCategory(a.name);
      const bVeg = this.isVegetarianCategory(b.name);
      if (aVeg === bVeg) return a.name.localeCompare(b.name);
      return aVeg ? -1 : 1;
    });
  }

  async findByCategory(category: string) {
    const lowerCategory = (category || '').toLowerCase();
    if (this.containsAny(lowerCategory, NON_VEG_BLOCKED_KEYWORDS)) {
      return [];
    }

    const { data } = await axios.get(
      `${MEALDB_BASE}/filter.php?c=${encodeURIComponent(category)}`,
    );
    // filter endpoint returns minimal data; enrich from cache or return as-is
    const mapped = (data.meals || []).map((m: Record<string, string>) => ({
      mealId: m.idMeal,
      name: m.strMeal,
      image: m.strMealThumb,
      category,
      dietType: this.getDietType({ name: m.strMeal, category }),
    }));

    const filtered = mapped.filter((meal: { name: string; category: string }) =>
      this.isAllowedRecipe(meal),
    );
    return this.sortVegFirst(filtered);
  }

  private normalizeArea(area: string): string {
    const trimmed = (area || '').trim();
    const aliases: Record<string, string> = {
      indian: 'India',
    };
    return aliases[trimmed.toLowerCase()] || trimmed;
  }

  async findByArea(area: string, limit = 24) {
    if (!area || !area.trim()) return [];

    const normalizedArea = this.normalizeArea(area);
    const { data } = await axios.get(
      `${MEALDB_BASE}/filter.php?a=${encodeURIComponent(normalizedArea)}`,
    );

    const meals: Record<string, string>[] = data.meals || [];
    if (!meals.length) return [];

    const safeLimit = Math.max(1, Math.min(60, Math.floor(limit || 24)));
    const ids = meals.slice(0, safeLimit).map((m) => m.idMeal);

    const detailed = await Promise.all(ids.map((id) => this.findById(id)));
    return this.sortVegFirst(detailed.filter(Boolean));
  }

  async findById(id: string) {
    const cached = await this.recipeModel.findOne({ mealId: id });
    if (cached && this.isFreshCache(cached)) {
      const cachedObj =
        typeof cached.toObject === 'function' ? cached.toObject() : cached;
      const correctedDietType = this.getDietType(cachedObj);
      const normalizedCached = {
        ...cachedObj,
        dietType: correctedDietType,
      };

      if (!this.isAllowedRecipe(normalizedCached)) return null;

      if (cachedObj.dietType !== correctedDietType) {
        this.recipeModel
          .updateOne({ mealId: id }, { $set: { dietType: correctedDietType } })
          .catch(() => null);
      }

      return normalizedCached;
    }

    const { data } = await axios.get(`${MEALDB_BASE}/lookup.php?i=${id}`);
    const meals: Record<string, string>[] = data.meals || [];
    if (!meals.length) return null;

    const transformed = this.transformMeal(meals[0]);
    if (!this.isAllowedRecipe(transformed)) return null;
    await this.upsertToCache(transformed);
    return transformed;
  }

  async getRandom() {
    for (let i = 0; i < 6; i++) {
      const { data } = await axios.get(`${MEALDB_BASE}/random.php`);
      const meals: Record<string, string>[] = data.meals || [];
      if (!meals.length) continue;

      const transformed = this.transformMeal(meals[0]);
      if (!this.isAllowedRecipe(transformed)) continue;

      this.upsertToCache(transformed).catch(() => null);
      return transformed;
    }

    return null;
  }
}

