'use client';
import { useEffect,useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import useKitchenStore from '@/hooks/useKitchenStore';
import GeneratedRecipeDetail from './GeneratedRecipeDetail';
import demoRecipe from '@/data/demoRecipe.json';
import s from './tools.module.css';
const PANTRY={items:[]},GENERATED={recipes:[]};
export default function GenerateRecipe() {
  const {user}=useAuth(), pantry=useKitchenStore('pantry',PANTRY), library=useKitchenStore('generated',GENERATED);
  const [available,setAvailable]=useState(null),[request,setRequest]=useState('A simple Indian meal for beginners'),[servings,setServings]=useState(2),[strict,setStrict]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[recipe,setRecipe]=useState(null);
  useEffect(()=>{fetch('/api/generate').then(r=>r.json()).then(d=>setAvailable(d.available)).catch(()=>setAvailable(false));},[]);
  useEffect(()=>{setRecipe(null);setError('');},[user?.id]);
  async function generate(e){e.preventDefault();
    if (!user) { setError('Please sign in to generate a recipe.'); window.dispatchEvent(new Event('openLoginModal')); return; }
    if (available === false) { setError('AI is unavailable. Check the server configuration and try again.'); return; }
    if (strict && !pantry.ready) { setError('Your pantry could not be loaded. Retry loading it, or switch off Only my pantry.'); return; }
    if (strict && !pantry.data.items.length) { setError('Add ingredients to your pantry, or switch off Only my pantry.'); return; }
    setBusy(true);setError('');try{const r=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pantry:pantry.ready ? pantry.data.items : [],request,servings:Number(servings),strict})});const d=await r.json();if(!r.ok)throw Error(d.error);setRecipe(d.recipe);}catch(e){setError(e.message);}finally{setBusy(false);}}
  return <main className={s.page}><p className={s.muted}>YOUR INGREDIENTS. A NEW IDEA.</p><h1>Create a recipe with AI.</h1><p>Beginner-friendly Indian meals from your pantry. Get full cooking instructions, portion sizes and USDA-based nutrition estimates. Review ingredient matches before relying on calories.</p><Link href="/pantry" className={s.secondary}>Manage pantry · {pantry.data.items.length} items</Link>{available===false && <p className={s.panel} role="status">AI generation is ready to connect. The app owner needs to configure a provider before you can generate recipes. Meanwhile, <Link href="/cook?mode=pantry">find live pantry recipes</Link>.</p>}{!user && <p><button onClick={()=>window.dispatchEvent(new Event('openLoginModal'))}>Sign in</button> to generate and save recipes.</p>}
    <div className={s.row}><button className={s.secondary} onClick={()=>setRecipe({...demoRecipe,isDemo:true})}>View sample recipe</button><span className={s.muted}>Previously generated sample · works without using AI quota</span></div>
    <form onSubmit={generate} className={s.panel}><label>What would you like to make?<textarea required maxLength={500} value={request} onChange={e=>setRequest(e.target.value)} /></label><div className={s.row}><label>Servings<input required type="number" min="1" max="20" value={servings} onChange={e=>setServings(e.target.value)} /></label><label className={s.check}><input type="checkbox" checked={strict} onChange={e=>setStrict(e.target.checked)} /> Only my pantry, within available quantities</label><button disabled={busy}>{busy?'Creating your recipe…':'Generate recipe'}</button></div><p className={s.muted}>With pantry-only switched off, you can generate any dish without adding pantry items. Strict mode requires known quantities. Include cooking water and staples. Your pantry and request are sent to the AI provider; ingredient names are sent to USDA for nutrition lookup.</p></form>{error&&<p role="alert" className={s.error}>{error}</p>}
    {!pantry.ready && <p role="status">{pantry.status || "Loading pantry…"} <button onClick={pantry.reload}>Retry loading</button></p>}
    {strict && pantry.ready && !pantry.data.items.length && <p role="status">Add pantry items, or switch off “Only my pantry” to generate a dish by name.</p>}
    {recipe && <GeneratedRecipeDetail key={recipe.id} recipe={recipe} ready={library.ready} saveStatus={library.status} onRetry={library.reload} saved={library.data.recipes.some(r=>r.id===recipe.id)} onSave={()=>library.save({recipes:[recipe,...library.data.recipes.filter(r=>r.id!==recipe.id)].slice(0,30)})} />}
    <section className={s.panel}><h2>Your generated recipes</h2><p role="status">{library.status}</p><button className={s.secondary} disabled={!library.ready} onClick={()=>library.save(library.data)}>Save again</button>{!library.data.recipes.length&&<p>No saved AI recipes yet.</p>}{library.data.recipes.map(r=><div className={s.row} key={r.id}><button className={s.secondary} onClick={()=>setRecipe(r)}>{r.name}</button><button className={s.secondary} disabled={!library.ready} onClick={()=>library.save({recipes:library.data.recipes.filter(item=>item.id!==r.id)})}>Remove</button></div>)}</section></main>;
}
