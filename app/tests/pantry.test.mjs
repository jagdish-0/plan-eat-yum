import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePantry, matchPantry, transformMeal } from '../src/lib/pantry.mjs';

test('normalizes common ingredient names and removes duplicates', () => {
  assert.deepEqual(parsePantry(' Eggs, onion\nONIONS; tomatoes'), ['egg', 'onion', 'tomato']);
});
test('never assumes oil or salt are available', () => {
  const result = matchPantry([{ name: 'Eggs' }, { name: 'Salt' }, { name: 'Olive Oil' }], ['egg']);
  assert.equal(result.allIngredientsPresent, false);
  assert.deepEqual(result.missing.map(item => item.name), ['Salt', 'Olive Oil']);
});
test('does not match ingredients by substring or unsafe substitution', () => {
  const result = matchPantry([{ name: 'Eggplant' }, { name: 'Peanut Butter' }, { name: 'Almond Milk' }], ['egg', 'butter', 'milk']);
  assert.equal(result.used.length, 0);
});
test('complete match requires a nonempty recipe', () => {
  assert.equal(matchPantry([], ['rice']).allIngredientsPresent, false);
  assert.equal(matchPantry([{ name: 'Eggs' }, { name: 'Salt' }], ['egg', 'salt']).allIngredientsPresent, true);
});
test('preserves quantities and instructions without inventing nutrition or servings', () => {
  const recipe = transformMeal({ idMeal: '1', strMeal: 'Eggs', strIngredient1: 'Egg', strMeasure1: '2', strInstructions: 'Boil water.\r\nCook eggs.' }, ['eggs']);
  assert.equal(recipe.ingredients[0].measure, '2');
  assert.equal(recipe.steps.length, 2);
  assert.equal(recipe.allIngredientsPresent, true);
  assert.equal(recipe.calories, undefined);
  assert.equal(recipe.servings, undefined);
});
