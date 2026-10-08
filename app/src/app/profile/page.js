'use client';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import s from '@/components/cook/tools.module.css';
export default function Profile() {
  const { user, loading, logout } = useAuth();
  if (loading) return <main className={s.page}>Loading account…</main>;
  if (!user) return <main className={s.page}><h1>Your account</h1><p>Sign in to sync your kitchen and expenses.</p><button onClick={() => window.dispatchEvent(new Event('openLoginModal'))}>Sign in</button></main>;
  return <main className={s.page}><h1>Your account</h1><section className={s.panel}><h2>{user.username}</h2><p>{user.email || 'No email supplied'}</p><div className={s.row}><Link href="/pantry">Pantry</Link><Link href="/liked">Saved recipes</Link><Link href="/ExpenseSplitter">Expense history</Link><Link href="/mealplan">Meal calendar</Link><button onClick={logout}>Sign out</button></div></section></main>;
}
