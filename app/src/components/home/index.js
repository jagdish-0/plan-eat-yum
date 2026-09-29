import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChefHat, Search, ShoppingBasket } from '../cook/icons';
import styles from '../cook/cook.module.css';

const dishes = [
  { name: 'Comfort in a bowl', caption: 'Dal, rice & a little home comfort', query: 'dal', image: '/Recipe/dal-makhani-raita.jpg', tag: 'THE EVERYDAY FAVOURITE' },
  { name: 'Make tonight delicious', caption: 'A homemade curry worth sharing', query: 'paneer', image: '/Recipe/paneer-butter-masala-naan.jpg', tag: 'BETTER TOGETHER' },
  { name: 'One pot. Happy flatmates.', caption: 'Explore fragrant rice dishes', query: 'rice', image: '/Recipe/veg-biryani-raita.jpg', tag: 'LESS WASHING UP' },
];

export default function HomeScreen() {
  return <div className={styles.home}>
    <section className={styles.hero}>
      <div className={styles.heroCopy}>
        <span className={styles.kicker}><span /> YOUR KITCHEN. YOUR PEOPLE.</span>
        <h1>A little less takeout.<br />A little more <em>homemade.</em></h1>
        <p>First time at the stove? You’re in the right place. Turn what’s in your kitchen into something worth sharing.</p>
        <form action="/cook" className={styles.heroSearch}><Search /><input name="q" aria-label="Search for a dish" placeholder="What would you like to cook?" maxLength={100} required /><button aria-label="Find recipes"><ArrowRight /></button></form>
        <Link href="/cook?mode=pantry" className={styles.pantryLink}><ShoppingBasket /> Or, cook with what I already have <ArrowRight /></Link>
        <div className={styles.heroFoot}><span><ChefHat /> Beginner-friendly discovery</span><span>Made for shared kitchens</span></div>
      </div>
      <div className={styles.heroVisual}>
        <div className={styles.imageArch}><Image src="/Recipe/paneer-butter-masala-naan.jpg" alt="Homemade paneer curry with naan, ready to share" fill priority sizes="(max-width: 760px) 100vw, 50vw" /></div>
        <div className={styles.imageStamp}>GOOD FOOD<br /><b>great company</b><span>THE FEASTO WAY</span></div>
        <div className={styles.heroNote}><span className={styles.noteIcon}><ShoppingBasket /></span><div><b>Start with what you have.</b><span>A few ingredients. So many possibilities.</span></div></div>
        <span className={styles.photoCaption}>HOMEMADE LOOKS GOOD ON YOU.</span>
      </div>
    </section>
    <section className={styles.actionStrip} aria-label="Kitchen tools">
      <Link href="/cook?mode=pantry"><span className={styles.toolIcon}><ShoppingBasket /></span><div><b>Check your kitchen</b><span>Find meals from your ingredients</span></div><ArrowRight /></Link>
      <Link href="/cook"><span className={styles.toolIcon}><ChefHat /></span><div><b>Find something delicious</b><span>Recipes with clear cooking steps</span></div><ArrowRight /></Link>
      <Link href="/ExpenseSplitter"><span className={styles.rupee}>₹</span><div><b>Share the food. Split the bill.</b><span>Keep shared meals fair</span></div><ArrowRight /></Link>
    </section>
    <section className={styles.inspiration}>
      <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>A LITTLE INSPIRATION</span><h2>What sounds good today?</h2></div><Link className={styles.textLink} href="/cook">Explore recipes <ArrowRight /></Link></div>
      <div className={styles.inspirationGrid}>{dishes.map(dish => <Link key={dish.query} href={`/cook?q=${dish.query}`} className={styles.dishCard}><div className={styles.dishImage}><Image src={dish.image} alt={dish.caption} fill sizes="(max-width: 640px) 100vw, 33vw" /></div><div className={styles.dishBody}><span className={styles.eyebrow}>{dish.tag}</span><h3>{dish.name}</h3><p>{dish.caption}</p><span className={styles.roundArrow}><ArrowRight /></span></div></Link>)}</div>
    </section>
    <section className={styles.pantryBanner}><div><span className={styles.eyebrow}>ALREADY IN YOUR CUPBOARD?</span><h2>Less shopping.<br />More making something of it.</h2><p>Add your ingredients and discover recipes that make the most of them. Even the salt and oil count.</p><Link href="/cook?mode=pantry" className={styles.primary}>Open my kitchen <ArrowRight /></Link></div><div className={styles.pantryIllustration}><span>MY KITCHEN</span><div>Rice <span>✓</span></div><div>Tomatoes <span>✓</span></div><div>Eggs <span>✓</span></div><p>Your next meal could already be here.</p></div></section>
    <section className={styles.optional}><ChefHat /><p>A spontaneous dinner or a whole week sorted.<br /><b>Cook your way.</b> Meal planning is here whenever you need it.</p><Link className={styles.textLink} href="/mealplan">Open meal planner <ArrowRight /></Link></section>
  </div>;
}
