import CookingRecipe from '@/components/cook/CookingRecipe';

export const metadata = { title: 'Let’s cook | Feasto' };
export default function RecipePage({ params }) {
  return <CookingRecipe id={params.id} />;
}
