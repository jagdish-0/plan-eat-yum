export function dateKey(date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
export function dayNutrition(entries, date) {
  const meals = Object.entries(entries).filter(([key]) => key.startsWith(`${date}:`)).map(([,value]) => value);
  return { calories: meals.reduce((sum, entry) => sum + (entry.kcal == null ? 0 : entry.kcal * entry.portions), 0), unknown: meals.filter(entry => entry.kcal == null).length, count: meals.length };
}
