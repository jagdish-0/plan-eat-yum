import test from 'node:test';
import assert from 'node:assert/strict';
import { ingredientGrams, nutrientsPer100g, summarizeNutrition, chooseFood } from '../src/lib/nutrition.mjs';
test('weights prefer measured grams and label volume estimates',()=>{
  assert.deepEqual(ingredientGrams({measure:'0.5 kg',estimatedGrams:20}),{grams:500,estimated:false});
  assert.deepEqual(ingredientGrams({measure:'1 cup',estimatedGrams:180}),{grams:180,estimated:true});
  assert.equal(ingredientGrams({measure:'1 cup'}),null);
});
test('USDA calories use kcal and do not misread kilojoules',()=>{
  const n=nutrientsPer100g({foodNutrients:[{nutrientId:1062,value:800},{nutrientId:1008,value:200},{nutrientId:1003,value:0}]});
  assert.equal(n.kcal,200);assert.equal(n.protein,0);assert.equal(n.fat,null);
});
test('partial nutrition never becomes a complete calorie total',()=>{
  const n=summarizeNutrition([{nutrients:{kcal:200,protein:8,carbs:20,fat:5}},{reason:'not matched'}],2);
  assert.equal(n.perServing.kcal,null);assert.equal(n.knownCalories,200);assert.equal(n.status,'partial');
  const full=summarizeNutrition([{nutrients:{kcal:200,protein:8,carbs:20,fat:5}}],2);
  assert.equal(full.perServing.kcal,100);assert.equal(full.perServing.protein,4);
});
test('matching does not silently choose cooked rice for raw rice',()=>{
  assert.equal(chooseFood([{description:'Rice white long grain cooked'}],'Rice white long grain raw'),null);
  assert.equal(chooseFood([{description:'Onions raw',fdcId:1}],'Onions raw').fdcId,1);
  assert.equal(chooseFood([{description:'Milk sweetened condensed'}],'Milk'),null);
});

test('partial cards retain nutrient-specific coverage without inventing missing values',()=>{
  const n=summarizeNutrition([{nutrients:{kcal:200,protein:0,carbs:null,fat:5}},{nutrients:{kcal:null,protein:8,carbs:null,fat:3}}],2);
  assert.equal(n.partialPerServing.kcal,100);
  assert.equal(n.perServing.kcal,null);
  assert.equal(n.partialPerServing.protein,4);
  assert.equal(n.perServing.protein,4);
  assert.equal(n.partialPerServing.carbs,null);
  assert.deepEqual(n.coverage,{kcal:1,protein:2,carbs:0,fat:2});
});
