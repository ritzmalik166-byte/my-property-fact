import { Montserrat } from "next/font/google";
import "./globals.css";

/** Montserrat for headings and body. */
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-s3",
  display: "swap",
});

const title = "Eldeco Greater Noida | 3 & 4 BR Life-Rich Homes | Starting ₹1.89 Cr*";
const description =
  "A new address of elevated living by Eldeco Group, unveiling soon in Greater Noida. Inspired by the 5 elements: spacious 3 & 4 BR homes in 7 standalone towers across 7.5 acres, all corner residences, 4 residences per floor and 4.42 acres of greens. Starting ₹1.89 Cr*.";

export const metadata = {
  /** Not for search engines — keeps this page (and everything under it) out of Google. */
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  title,
  description,
  keywords: [
    "Eldeco Greater Noida",
    "Eldeco new launch Greater Noida",
    "Eldeco Group new project",
    "3 BHK flats Greater Noida",
    "4 BHK apartments Greater Noida",
    "luxury apartments Greater Noida",
  ],
  alternates: { canonical: "/eldeco-greater-noida" },
  openGraph: {
    type: "website",
    url: "/eldeco-greater-noida",
    title,
    description,
    siteName: "My Property Fact",
    images: [{ url: "/eldeco-greater-noida/desktop-eldeco-greater-noida.jpeg", width: 5003, height: 2618, alt: "Eldeco — 3 & 4 BR homes, unveiling soon in Greater Noida" }],
  },
  icons: { icon: "/eldeco-greater-noida/favicon.png" },
};

export const viewport = {
  themeColor: "#33251f",
};

export default function EldecoGreaterNoidaLayout({ children }) {
  return <div className={`s3-root ${montserrat.variable} ${montserrat.className}`}>{children}</div>;
}
