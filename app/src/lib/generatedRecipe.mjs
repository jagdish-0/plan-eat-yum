import { matchPantry, normalizeIngredient, parseMeasure } from './pantry.mjs';
export function validateGeneratedRecipe(input, pantry, strict) {
  if (!input || typeof input.name !== 'string' || !input.name.trim() || input.name.length > 120 || !Number.isInteger(input.servings) || input.servings < 1 || input.servings > 20 || !Array.isArray(input.ingredients) || !input.ingredients.length || input.ingredients.length > 30 || !Array.isArray(input.steps) || !input.steps.length || input.steps.length > 30) throw Error('The AI returned an incomplete recipe. Try again.');
  const ingredients=input.ingredients.map(item => {
    if (!item || typeof item.name !== 'string' || !normalizeIngredient(item.name) || item.name.length > 80 || typeof item.measure !== 'string' || item.measure.length > 60 || !parseMeasure(item.measure) || parseMeasure(item.measure).quantity <= 0) throw Error('The AI returned unclear ingredient quantities. Try again.');
    return {name:normalizeIngredient(item.name),measure:item.measure,...(Number.isFinite(item.estimatedGrams) && item.estimatedGrams > 0 && item.estimatedGrams <= 100000 ? {estimatedGrams:item.estimatedGrams} : {})};
  });
  if (input.steps.some(step => typeof step !== 'string' || !step.trim() || step.length > 1500)) throw Error('The AI returned invalid cooking steps. Try again.');
  if (/\b(beef|veal|oxtail)\b/i.test([input.name,...ingredients.map(i=>i.name),...input.steps].join(' '))) throw Error('The AI recipe did not meet your food preferences. Try again.');
  const match=matchPantry(ingredients,pantry);
  if (strict && (match.missing.length || match.uncertain.length)) throw Error('The AI could not make a recipe within your exact pantry quantities. Check quantities or allow extra ingredients.');
  const short = (value,max=500) => typeof value === 'string' ? value.trim().slice(0,max) : '';
  const minutes = value => Number.isInteger(value) && value >= 0 && value <= 1440 ? value : null;
  return {name:input.name.trim(),description:short(input.description),prepMinutes:minutes(input.prepMinutes),cookMinutes:minutes(input.cookMinutes),difficulty:['Easy','Medium','Hard'].includes(input.difficulty)?input.difficulty:'Easy',equipment:Array.isArray(input.equipment)?input.equipment.filter(i=>typeof i==='string').slice(0,10).map(i=>short(i,80)):[],tips:Array.isArray(input.tips)?input.tips.filter(i=>typeof i==='string').slice(0,6).map(i=>short(i)):[],servings:input.servings,ingredients,steps:input.steps.map(step=>step.trim()),instructions:input.steps.join('\n'),source:'AI generated',area:'Indian inspired',category:'Homemade',caloriesPerServing:null,...match};
}
