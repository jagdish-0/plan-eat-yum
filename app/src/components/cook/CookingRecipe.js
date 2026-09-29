'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChefHat, Check } from './icons';
import styles from './cook.module.css';
import RecipeActions from './RecipeActions';

export default function CookingRecipe({ id }) {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [cooking, setCooking] = useState(false);
  const [step, setStep] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setCooking(false); setStep(0); setFinished(false);
    fetch(`/api/cook?id=${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error); return data; })
      .then(data => { if (!data.recipes?.length) throw new Error('This recipe could not be found. Try another dish.'); setRecipe(data.recipes[0]); })
      .catch(err => { if (err.name !== 'AbortError') setError(err.message || 'Could not load this recipe.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, attempt]);

  return <div className={styles.detail}>
    <Link href="/cook" className={styles.back}>← Explore recipes</Link>
    {loading ? <div className={styles.empty} role="status"><ChefHat /><h2>Getting everything ready…</h2><p>Loading your recipe and cooking instructions.</p></div> : error ? <div className={styles.empty} role="alert"><h2>Let’s try that again.</h2><p>{error}</p><button className={styles.secondary} onClick={() => setAttempt(value => value + 1)}>Retry</button></div> : recipe && <>
      <div className={styles.detailHero}><div className={styles.detailPhoto}><Image src={recipe.image || '/Recipe/veg-pulao.jpg'} alt={recipe.name} fill priority unoptimized sizes="(max-width: 760px) 100vw, 50vw" /></div><div><span className={styles.eyebrow}>{recipe.area} · {recipe.category}</span><h1>{recipe.name}</h1><p>{recipe.ingredients.length} ingredients. A homemade meal to make your own.</p><p className={styles.hint}>Recipe from TheMealDB. Servings, cooking time and nutrition are not supplied for this recipe. Quantities below are the original recipe amounts.</p>{recipe.steps.length > 0 && <a href="#cooking-steps" className={styles.primary} onClick={() => { setCooking(true); setStep(0); setFinished(false); }}>Start cooking <ArrowRight /></a>}</div></div>
      <RecipeActions key={recipe.id} recipe={recipe} />
      <div className={styles.detailColumns}><aside className={styles.ingredientPanel}><h2>Gather your ingredients</h2><p className={styles.hint}>Tick off each item as you get it ready.</p>{recipe.ingredients.map((item, index) => <label key={`${item.name}-${index}`} className={styles.ingredientRow}><input type="checkbox" /><span>{item.name}<small>{item.measure || 'Amount not specified'}</small></span></label>)}<Link href="/pantry" className={styles.textLink} style={{ marginTop: 24 }}>Check my kitchen <ArrowRight /></Link></aside>
        <section id="cooking-steps" style={{ scrollMarginTop: 120 }}><h2>{cooking ? 'One step at a time.' : 'Let’s make it.'}</h2>
          {cooking ? <div className={styles.cookingPanel} aria-live="polite">{finished ? <><Check /><h2>You made it. Enjoy your meal!</h2><p>Good food tastes even better with good company.</p><div className={styles.cookingActions}><button className={styles.secondary} onClick={() => setCooking(false)}>View recipe again</button><Link href="/ExpenseSplitter" className={styles.primary}>Split the bill <ArrowRight /></Link></div></> : <><span className={styles.eyebrow}>STEP {step + 1} OF {recipe.steps.length}</span><div className={styles.progress} role="progressbar" aria-label="Recipe progress" aria-valuenow={step + 1} aria-valuemin={0} aria-valuemax={recipe.steps.length}><div style={{ width: `${(step + 1) / recipe.steps.length * 100}%` }} /></div><p>{recipe.steps[step]}</p><div className={styles.cookingActions}><button className={styles.secondary} disabled={step === 0} onClick={() => setStep(value => value - 1)}>Previous</button><button className={styles.primary} onClick={() => step + 1 === recipe.steps.length ? setFinished(true) : setStep(value => value + 1)}>{step + 1 === recipe.steps.length ? 'Finish cooking' : 'Next step'} <ArrowRight /></button></div><button className={styles.textLink} style={{ marginTop: 20 }} onClick={() => setCooking(false)}>Show all instructions</button></>}</div> : <ol className={styles.steps}>{recipe.steps.map((instruction, index) => <li key={index}><span>{index + 1}</span><p>{instruction}</p></li>)}</ol>}
          {!recipe.steps.length && <p className={styles.hint}>Cooking instructions are unavailable for this recipe.</p>}
        </section></div>
    </>}
  </div>;
}
