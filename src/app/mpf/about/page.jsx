import { Alumni_Sans } from 'next/font/google';
import MpfAboutPage from '@/components/figma-implementation/MpfAboutPage';

const alumniSans = Alumni_Sans({
  subsets: ['latin'],
  weight: ['700', '900'],
  variable: '--mpf-font-alumni',
  display: 'swap',
});

export const metadata = {
  title: 'About Us | My Property Fact',
  description:
    'At My Property Fact, transparency, trust, and innovation are at the heart of everything we do across India’s real estate journey.',
};

export default function MpfAboutRoutePage() {
  return (
    <div className={alumniSans.variable}>
      <MpfAboutPage />
    </div>
  );
}
