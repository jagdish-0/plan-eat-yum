'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Check, ChefHat, Search, ShoppingBasket, X } from './icons';
import { parsePantry, matchPantry } from '@/lib/pantry.mjs';
import useKitchenStore from '@/hooks/useKitchenStore';
import styles from './cook.module.css';

const suggestions = ['Rice', 'Eggs', 'Onion', 'Tomato', 'Potato', 'Garlic', 'Salt', 'Olive oil'];
const EMPTY_PANTRY = { items: [] };

export default function CookExplorer() {
  const params = useSearchParams();
  const [mode, setMode] = useState(params.get('mode') === 'pantry' ? 'pantry' : 'search');
  const [query, setQuery] = useState(params.get('q') || '');
  const shelf = useKitchenStore('pantry', EMPTY_PANTRY);
  const pantry = shelf.data.items.map(item => item.name);
  const [draft, setDraft] = useState('');
  const [strict, setStrict] = useState(true);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [partial, setPartial] = useState(false);
  const controller = useRef(null);
  const version = useRef(0);
  const initialSearch = useRef(null);

  useEffect(() => {
    try {
      // Pantry is restored by the shared account/guest store.
    } catch { setNotice('Your pantry could not be restored. You can add ingredients below.'); }
    return () => controller.current?.abort();
  }, []);

  useEffect(() => {
    if (mode === 'search') initialSearch.current?.();
  }, [mode]);

  function invalidate() {
    controller.current?.abort();
    version.current++;
    setLoading(false); setSearched(false); setRecipes([]); setError('');
  }

  function savePantry(next) {
    invalidate(); shelf.save({ items: next.map(name => shelf.data.items.find(item => item.name === name) || { name, quantity: null, unit: 'count' }) });
  }

  function add(value = draft) {
    const next = parsePantry([...pantry, value].join(','));
    savePantry(next); setDraft('');
  }

  async function search(event) {
    event?.preventDefault();
    const currentPantry = mode === 'pantry' && draft.trim() ? parsePantry([...pantry, draft].join(',')) : pantry;
    if (mode === 'pantry' && draft.trim()) { savePantry(currentPantry); setDraft(''); }
    if (mode === 'pantry' && !currentPantry.length) {
      setError('Add at least one ingredient to get started.'); return;
    }
    controller.current?.abort();
    const request = new AbortController(); controller.current = request;
    const requestVersion = ++version.current;
    setLoading(true); setError(''); setSearched(false); setRecipes([]);
    try {
      const searchParams = new URLSearchParams(mode === 'pantry' ? { ingredients: currentPantry.join(',') } : { q: query.trim() });
      const response = await fetch(`/api/cook?${searchParams}`, { signal: request.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load recipes. Please try again.');
      if (requestVersion !== version.current) return;
      setRecipes(data.recipes || []); setPartial(Boolean(data.partial)); setSearched(true);
    } catch (err) {
      if (err.name !== 'AbortError' && requestVersion === version.current) setError(err.message);
    } finally { if (requestVersion === version.current) setLoading(false); }
  }

  const matched = mode === 'pantry' ? recipes.map(recipe => ({ ...recipe, ...matchPantry(recipe.ingredients, shelf.data.items) })) : recipes;
  const visible = mode === 'pantry' && strict ? matched.filter(recipe => recipe.allIngredientsPresent) : matched;
  initialSearch.current = () => search();

  return <div className={styles.explorer}>
    <Link className={styles.back} href="/">← Back to home</Link>
    <div className={styles.explorerHeading}><span className={styles.eyebrow}>A LITTLE INSPIRATION. A HOMEMADE MEAL.</span>
      <h1>Your next meal starts here.</h1><p>Find a dish you love, or start with what’s already in your kitchen.</p></div>
    <div className={styles.tabs} aria-label="Recipe discovery mode">
      <button type="button" aria-pressed={mode === 'search'} onClick={() => { if (mode !== 'search') { invalidate(); setMode('search'); } }}><Search /> Find a recipe</button>
      <button type="button" aria-pressed={mode === 'pantry'} onClick={() => { invalidate(); setMode('pantry'); }}><ShoppingBasket /> Use my ingredients</button>
    </div>
    <section className={styles.searchPanel} aria-label="Recipe search">
      <form onSubmit={search}>
        {mode === 'search' ? <><label htmlFor="dish-query">What would you like to cook?</label>
          <div className={styles.inputRow}><Search /><input id="dish-query" maxLength={100} value={query} onChange={e => setQuery(e.target.value)} placeholder="Try dal, biryani, omelette…" /><button className={styles.primary} disabled={loading}>Find recipes <ArrowRight /></button></div>
          <div className={styles.suggestions} style={{ marginTop: 12 }}><span>Or browse the selection below. Clear your search and select Find recipes to see all suggestions again.</span></div>
          <p className={styles.hint}>Indian favourites first, followed by flavours from around the world. No meal plan needed.</p></> : <>
          <label htmlFor="pantry-entry">What’s in your kitchen?</label>
          <div className={styles.inputRow}><ShoppingBasket /><input id="pantry-entry" maxLength={400} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Add ingredients, separated by commas" onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} /><button type="button" className={styles.secondary} onClick={() => add()} disabled={!draft.trim()}>Add items</button></div>
          <div className={styles.chips}>{pantry.map(item => <button key={item} type="button" className={styles.ingredient} onClick={() => savePantry(pantry.filter(value => value !== item))} aria-label={`Remove ${item}`}>{item}<X /></button>)}</div>
          <div className={styles.suggestions}><span>Quick add</span>{suggestions.map(item => <button type="button" key={item} onClick={() => add(item)}>+ {item}</button>)}</div>
          <div className={styles.pantryActions}><label className={styles.checkbox}><input type="checkbox" checked={strict} onChange={e => setStrict(e.target.checked)} /> Only recipes with all listed ingredients</label><button className={styles.primary} disabled={loading}>Find my next meal <ArrowRight /></button></div>
          <p className={styles.hint}>{shelf.status}. <Link href="/pantry">Manage pantry quantities</Link> · <Link href="/generate">Create a recipe with AI</Link>. Unknown amounts need checking before cooking.</p>
        </>}
      </form>
      {notice && <p role="status" className={styles.hint}>{notice}</p>}
      {error && <div role="alert" className={styles.error}>{error} <button type="button" className={styles.textLink} onClick={search}>Try again</button></div>}
    </section>
    <div aria-live="polite" aria-busy={loading}>
      {loading && <div className={styles.empty}><ChefHat /><h2>Looking for your next homemade meal…</h2><p>Checking full recipes and ingredients.</p></div>}
      {!loading && !searched && !error && <div className={styles.empty}><ChefHat /><h2>Good food starts with a little curiosity.</h2><p>{mode === 'pantry' ? 'Add what you have. We’ll help you find what to make.' : 'Search for a favourite dish and give it a go.'}</p></div>}
      {searched && <><div className={styles.resultsHeading}><h2>{visible.length ? `${visible.length} recipes to explore` : 'No matching recipes this time'}</h2><span>Recipes from TheMealDB</span></div>
        {mode === 'pantry' && <p className={styles.hint}>We check a selection of live recipes, not every possible dish. Similar ingredients are not assumed to be substitutes.</p>}
        {partial && <p role="status" className={styles.hint}>Some recipes couldn’t be checked. You can search again for more results.</p>}
        {!visible.length && <div className={styles.empty}><ShoppingBasket /><h2>{mode === 'pantry' && strict ? 'Let’s work with what you have.' : 'Try another dish or ingredient.'}</h2><p>{mode === 'pantry' && strict ? 'No complete matches in the recipes checked. Add more pantry items, or see recipes with missing ingredients.' : 'Try a simpler name, like “rice” or “potato”.'}</p>{mode === 'pantry' && strict && recipes.length > 0 && <button className={styles.secondary} onClick={() => setStrict(false)}>Show recipes with missing ingredients</button>}</div>}
        <div className={styles.recipeGrid}>{visible.map(recipe => <article key={recipe.id} className={styles.recipeCard}>
          <Link href={`/cook/${recipe.id}`} className={styles.recipeImage}><Image src={recipe.image || '/Recipe/veg-pulao.jpg'} alt={recipe.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw" unoptimized /></Link>
          <div className={styles.recipeBody}><span className={styles.eyebrow}>{recipe.area || 'Home cooking'} · {recipe.category}</span><h3><Link href={`/cook/${recipe.id}`}>{recipe.name}</Link></h3>
            {mode === 'pantry' ? <><p className={recipe.allIngredientsPresent ? styles.match : styles.hint}>{recipe.allIngredientsPresent ? <><Check /> All ingredient names matched</> : `${recipe.used.length} ingredients matched · ${recipe.missing.length} missing`}</p>{recipe.missing.length > 0 && <p className={styles.missing}>You’ll need: {recipe.missing.map(item => item.name).join(', ')}</p>}</> : <p className={styles.hint}>{recipe.ingredients.length} ingredients · Step-by-step instructions</p>}
            <Link className={styles.textLink} href={`/cook/${recipe.id}`}>Let’s cook <ArrowRight /></Link></div>
        </article>)}</div></>}
    </div>
  </div>;
}
