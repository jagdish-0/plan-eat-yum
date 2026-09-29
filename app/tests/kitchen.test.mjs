import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMeasure, matchPantry } from '../src/lib/pantry.mjs';
import { moneyToPaise, splitEqual, balances, expenseCsv, settleSuggestions } from '../src/lib/expenses.mjs';
import { dateKey, dayNutrition } from '../src/lib/planner.mjs';
import { validateGeneratedRecipe } from '../src/lib/generatedRecipe.mjs';
test('quantities support fractions and compatible units, never density assumptions',()=>{
  assert.deepEqual(parseMeasure('1 1/2 kg'),{quantity:1500,unit:'g'});
  assert.deepEqual(parseMeasure('½ tbsp'),{quantity:7.5,unit:'ml'});
  assert.equal(parseMeasure('2 large'),null);
  const result=matchPantry([{name:'Rice',measure:'1 kg'},{name:'Rice',measure:'600 g'}],[{name:'rice',quantity:1.5,unit:'kg'}]);
  assert.equal(result.missing[0].measure,'100 g');
  assert.equal(matchPantry([{name:'rice',measure:'1 cup'}],[{name:'rice',quantity:1000,unit:'g'}]).uncertain.length,1);
  assert.equal(matchPantry([{name:'rice',measure:'1 g'}],[{name:'rice',quantity:0,unit:'g'}]).missing.length,1);
});
test('money is exact in paise and split remainders conserve the full bill',()=>{
  assert.equal(moneyToPaise('10.01'),1001); assert.throws(()=>moneyToPaise('1.005'));
  const shares=splitEqual(1001,['a','b','c']); assert.equal(Object.values(shares).reduce((a,b)=>a+b),1001);
  const expense={type:'expense',date:'2026-09-29',title:'Dinner',paid:{a:1001},shares};
  const net=balances([expense]); assert.equal(Object.values(net).reduce((a,b)=>a+b),0);
  const payments=settleSuggestions(net).map(p=>({...p,type:'repayment'}));
  assert.ok(Object.values(balances([expense,...payments])).every(value=>value===0));
  assert.equal(balances([{...expense,void:true}]).a,undefined);
});
test('CSV preserves details and blocks spreadsheet formula execution',()=>{
  const csv=expenseCsv([{type:'expense',date:'2026-09-29',title:'=HYPERLINK("x")',paid:{a:100},shares:{a:50,b:50}}]);
  assert.ok(csv.includes('"\'=HYPERLINK(""x"")"')); assert.ok(csv.includes('Net balance INR'));
});
test('local dates and portion totals keep unknown calories visible',()=>{
  assert.equal(dateKey(new Date(2026,8,29,0,1)),'2026-09-29');
  assert.deepEqual(dayNutrition({'2026-09-29:Lunch':{kcal:300,portions:2},'2026-09-29:Dinner':{kcal:null,portions:1}},'2026-09-29'),{calories:600,unknown:1,count:2});
});
test('AI validation enforces pantry quantities, complete steps and no beef',()=>{
  const recipe={name:'Rice',servings:2,ingredients:[{name:'rice',measure:'200 g'}],steps:['Cook the rice.']};
  assert.equal(validateGeneratedRecipe(recipe,[{name:'rice',quantity:300,unit:'g'}],true).source,'AI generated');
  assert.throws(()=>validateGeneratedRecipe(recipe,[{name:'rice',quantity:100,unit:'g'}],true));
  assert.throws(()=>validateGeneratedRecipe({...recipe,name:'Beef curry'},[],false));
  assert.throws(()=>validateGeneratedRecipe({...recipe,steps:[]},[],false));
});
