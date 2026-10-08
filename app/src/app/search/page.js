import { redirect } from 'next/navigation';
export default function SearchPage({ searchParams }) { redirect(`/cook?q=${encodeURIComponent(searchParams.q || searchParams.query || '')}`); }
