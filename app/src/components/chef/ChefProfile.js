'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import chefs from '../chefs';
import s from '../cook/tools.module.css';
export default function ChefProfile() {
  const {id}=useParams(), chef=chefs.find(item=>String(item.id)===id);
  if(!chef) return <main className={s.page}><h1>Chef not found</h1><Link href="/chef">Browse chefs</Link></main>;
  return <main className={s.page}><Link href="/chef">← All chefs</Link><section className={s.panel}><div className={s.row}><Image src={chef.image} alt={chef.name} width={180} height={180} unoptimized style={{borderRadius:20,objectFit:'cover'}}/><div><h1>{chef.name}</h1><p>{chef.bio}</p><p className={s.muted}>An independent learning directory. These chefs are not presented as Feasto partners.</p></div></div><div className={s.row}>{chef.social?.instagram && <a className={s.secondary} target="_blank" rel="noopener noreferrer" href={`https://www.instagram.com/${encodeURIComponent(chef.social.instagram)}/`}>Instagram ↗</a>}<a className={s.secondary} target="_blank" rel="noopener noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(chef.name+' beginner Indian cooking recipes')}`}>Find cooking lessons on YouTube ↗</a></div></section><section className={s.panel}><h2>Learn, then give it a go.</h2><p>Use the chef’s published lessons for their recipes. Our live recipe library is supplied separately by TheMealDB.</p><Link className={s.button} href="/cook">Explore Indian recipes</Link></section></main>;
}
