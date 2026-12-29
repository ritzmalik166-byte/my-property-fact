import { Outfit, Poppins, Open_Sans, Inter, Plus_Jakarta_Sans } from 'next/font/google';
import '@/components/figma-implementation/styles/figma-page.css';
import '@/components/figma-implementation/styles/mpf-subpages.css';
import '@/components/figma-implementation/styles/mpf-calculators-property.css';
import '@/components/figma-implementation/styles/mpf-compare.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--mpf-font-outfit',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--mpf-font-poppins',
  display: 'swap',
});

const openSans = Open_Sans({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--mpf-font-open-sans',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--mpf-font-inter',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--mpf-font-jakarta',
  display: 'swap',
});

export const metadata = {
  title: 'My Property Fact | RERA-Verified Properties Across India',
  description:
    'Discover verified residential and commercial real estate projects across India with smart EMI tools, Locate Score, and registry transaction benchmarks.',
};

export default function MpfLayout({ children }) {
  return (
    <div
      className={`${outfit.variable} ${poppins.variable} ${openSans.variable} ${inter.variable} ${jakarta.variable}`}
      style={{ margin: 0, padding: 0, backgroundColor: '#ffffff' }}
    >
      {children}
    </div>
  );
}
