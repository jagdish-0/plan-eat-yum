'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import useKitchenStore from '@/hooks/useKitchenStore';
import { useAuth } from '@/context/AuthContext';
import { matchPantry } from '@/lib/pantry.mjs';
import { getSavedRecipesForCurrentUser, toggleSavedRecipe } from '@/lib/api';
import s from './tools.module.css';
const EMPTY = { items: [] };
export default function RecipeActions({ recipe }) {
  const pantry=useKitchenStore('pantry',EMPTY), shopping=useKitchenStore('shopping',EMPTY), {user}=useAuth();
  const [message,setMessage]=useState(''), [saved,setSaved]=useState(false), [busy,setBusy]=useState(false), [added,setAdded]=useState(false);
  useEffect(() => { let alive=true; setSaved(false); if (user && recipe.source !== 'AI generated') getSavedRecipesForCurrentUser(user).then(ids => {if(alive) setSaved(ids.includes(String(recipe.id)));}).catch(() => {}); return () => {alive=false;}; }, [user,recipe.id,recipe.source]);
  const match=matchPantry(recipe.ingredients,pantry.data.items);
  function addMissing() {
    const items=[...match.missing,...match.uncertain.map(item => ({...item,needsCheck:true}))];
    shopping.save(current => ({items:[...current.items,...items.map(item => ({...item,id:crypto.randomUUID(),source:recipe.name,price:null,bought:false}))]}));
    setAdded(true); setMessage(`${items.length} items added. Review quantities in your shopping list.`);
  }
  async function favorite() { if (!user) { window.dispatchEvent(new Event('openLoginModal')); return; } setBusy(true); try {const ids=await toggleSavedRecipe(user,recipe.id,!saved);setSaved(ids.includes(String(recipe.id)));}catch(e){setMessage(e.message);}finally{setBusy(false);} }
  return <section className={s.panel}><h2>Check your kitchen</h2><p>{!pantry.ready ? pantry.status || 'Loading pantry…' : match.quantitiesVerified ? 'You have all listed ingredients and quantities.' : `${match.missing.length} missing or short · ${match.uncertain.length} quantities to check`}</p>{match.missing.length>0 && <p>{match.missing.map(item => `${item.name} (${item.measure || 'amount unspecified'})`).join(', ')}</p>}<div className={s.row}><button disabled={!pantry.ready || !shopping.ready || added || (!match.missing.length && !match.uncertain.length)} onClick={addMissing}>{added ? 'Added to shopping list' : 'Add missing / unchecked items'}</button><Link href="/grocery" className={s.secondary}>Shopping list</Link><Link href="/pantry" className={s.secondary}>Edit pantry</Link><Link href="/mealplan" className={s.secondary}>Plan a meal (optional)</Link>{recipe.source !== 'AI generated' && <button className={s.secondary} disabled={busy} onClick={favorite}>{saved ? 'Unsave recipe' : 'Save recipe'}</button>}</div><p role="status">{message || shopping.status}</p></section>;
}
