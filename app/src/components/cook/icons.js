const Icon = ({ children, ...props }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{children}</svg>;
export const Search = () => <Icon><circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" /></Icon>;
export const ArrowRight = () => <Icon><path d="M4 12h16m-6-6 6 6-6 6" /></Icon>;
export const ShoppingBasket = () => <Icon><path d="M3 9h18l-2 11H5L3 9Zm4 0 5-7 5 7M9 13v3m6-3v3" /></Icon>;
export const ChefHat = () => <Icon><path d="M7 15a5 5 0 0 1-1-10 6 6 0 0 1 12 0 5 5 0 0 1-1 10v6H7v-6Zm0 2h10" /></Icon>;
export const Check = () => <Icon><path d="m5 12 4 4L19 6" /></Icon>;
export const X = () => <Icon><path d="m6 6 12 12M6 18 18 6" /></Icon>;
