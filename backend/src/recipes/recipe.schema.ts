import { Schema, Document } from 'mongoose';

export interface RecipeDocument extends Document {
  mealId: string;
  name: string;
  category: string;
  dietType: 'Vegetarian' | 'Non-Vegetarian';
  area: string;
  instructions: string;
  image: string;
  ingredients: string[];
  estimatedCalories: number;
  cachedAt: Date;
}

export const RecipeSchema = new Schema({
  mealId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, index: true },
  category: { type: String, default: '' },
  dietType: {
    type: String,
    enum: ['Vegetarian', 'Non-Vegetarian'],
    default: 'Vegetarian',
  },
  area: { type: String, default: '' },
  instructions: { type: String, default: '' },
  image: { type: String, default: '' },
  ingredients: [{ type: String }],
  estimatedCalories: { type: Number, default: 0 },
  cachedAt: { type: Date, default: Date.now },
});
