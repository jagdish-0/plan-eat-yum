import { Suspense } from 'react';
import CookExplorer from '@/components/cook/CookExplorer';

export const metadata = { title: 'Find your next meal | Feasto' };
export default function CookPage({ searchParams }) {
  return <Suspense fallback={<p className="p-12 text-center">Opening your kitchen…</p>}><CookExplorer key={`${searchParams.mode || ''}:${searchParams.q || ''}`} /></Suspense>;
}
