'use client';
import { useState } from 'react';
import Link from 'next/link';
import useKitchenStore from '@/hooks/useKitchenStore';
import { normalizeIngredient } from '@/lib/pantry.mjs';
import s from './tools.module.css';
const EMPTY = { items: [] };
export default function Pantry() {
  const { data, save, ready, status, reload } = useKitchenStore('pantry', EMPTY);
  const [name, setName] = useState(''), [quantity, setQuantity] = useState(''), [unit, setUnit] = useState('g'), [error, setError] = useState('');
  function add(e) {
    e.preventDefault(); setError('');
    const normalized = normalizeIngredient(name);
    if (!normalized || (quantity !== '' && (!Number.isFinite(Number(quantity)) || Number(quantity) < 0))) return setError('Enter an ingredient and a valid quantity.');
    const item = { name: normalized, quantity: quantity === '' ? null : Number(quantity), unit };
    save({ items: [...data.items.filter(i => i.name !== normalized), item] }); setName(''); setQuantity('');
  }
  return <main className={s.page}><p className={s.muted}>YOUR KITCHEN</p><h1>Cook with what you have.</h1><p>Add quantities for more accurate recipe matches. Leave an amount blank if you need to check it.</p><p role="status">{status}</p>{!ready && <button type="button" onClick={reload}>Retry loading saved data</button>}
    <div className={s.row}><Link href="/cook?mode=pantry" className={s.button}>Find pantry recipes</Link><Link href="/generate" className={s.secondary}>Create with AI</Link><Link href="/grocery" className={s.secondary}>Shopping list</Link></div>
    <form onSubmit={add} className={s.panel}><div className={s.row}><label>Ingredient<input required maxLength={70} placeholder="Rice, atta, eggs…" value={name} onChange={e => setName(e.target.value)} /></label><label>Amount<input type="number" min="0" max="100000" step="any" placeholder="Unknown" value={quantity} onChange={e => setQuantity(e.target.value)} /></label><label>Unit<select value={unit} onChange={e => setUnit(e.target.value)}>{['g','kg','ml','l','tsp','tbsp','cup','count'].map(u => <option key={u}>{u}</option>)}</select></label><button disabled={!ready}>Add / update</button></div><p className={s.muted}>Adding an existing ingredient replaces its quantity. Cup = 240 ml, tbsp = 15 ml, tsp = 5 ml. Weight and volume are never assumed interchangeable.</p></form>
    {error && <p role="alert" className={s.error}>{error}</p>}<section className={s.panel}><h2>On your shelf · {data.items.length}</h2>{!data.items.length && <p>Your pantry is empty. Add staples such as oil and salt too.</p>}{data.items.map(item => <div key={item.name} className={s.row}><strong>{item.name}</strong><span>{item.quantity == null ? 'Amount unknown' : `${item.quantity} ${item.unit}`}</span><button disabled={!ready} className={s.secondary} onClick={() => { setName(item.name); setQuantity(item.quantity ?? ''); setUnit(item.unit); }}>Edit</button><button disabled={!ready} className={s.secondary} onClick={() => save({ items: data.items.filter(i => i.name !== item.name) })}>Remove {item.name}</button></div>)}<button className={s.secondary} disabled={!ready} onClick={() => save(data)}>Save again</button></section></main>;
}
