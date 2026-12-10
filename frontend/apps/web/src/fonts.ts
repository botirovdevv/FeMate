import { Inter, Manrope } from 'next/font/google';

// Manrope and Inter, as in the app; both have Cyrillic for the Russian page.
export const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' });
export const manrope = Manrope({ subsets: ['latin', 'cyrillic'], variable: '--font-manrope', display: 'swap', weight: ['500', '700', '800'] });

// Runs before paint so the saved or system theme shows without a flash.
export const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;
