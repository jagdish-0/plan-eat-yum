import { redirect } from 'next/navigation';
export default async function IngredientsPage({ params }) { const { id } = await params; redirect(`/cook/${encodeURIComponent(id)}`); }
