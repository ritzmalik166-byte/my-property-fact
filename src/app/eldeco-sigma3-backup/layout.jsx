import { Montserrat } from "next/font/google";
import "./globals.css";

/** Same typeface as eldeco-sigma3.com — Montserrat for headings and body. */
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-s3",
  display: "swap",
});

const title = "Eldeco Sigma 3 | 3 & 4 BHK Luxury Apartments, Sector Sigma 3 Greater Noida | ₹1.95 Cr*";
const description =
  "Eldeco Sigma 3 — 3 & 4 BHK luxury residences in Sector Sigma 3, Greater Noida. 7 towers (G+30), 8-acre community, approx. 1,00,000 sq.ft. clubhouse. EOI: 3 BHK ₹5 Lakh, 4 BHK ₹7 Lakh. Prices from ₹1.95 Cr*.";

export const metadata = {
  /** Not for search engines — keeps this page (and everything under it) out of Google. */
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  title,
  description,
  keywords: [
    "Eldeco Sigma 3",
    "Eldeco Sigma 3 Greater Noida",
    "Eldeco new launch Greater Noida",
    "3 BHK flats Greater Noida",
    "4 BHK apartments Greater Noida",
    "Sector Sigma 3 Greater Noida",
  ],
  alternates: { canonical: "/eldeco-sigma3-backup" },
  openGraph: {
    type: "website",
    url: "/eldeco-sigma3-backup",
    title,
    description,
    siteName: "My Property Fact",
    images: [{ url: "/eldeco-sigma3/banner-skyline.jpg", width: 2200, height: 1268, alt: "Eldeco Sigma 3, Greater Noida" }],
  },
  icons: { icon: "/eldeco-sigma3/favicon.png" },
};

export const viewport = {
  themeColor: "#33251f",
};

export default function EldecoSigma3Layout({ children }) {
  return <div className={`s3-root ${montserrat.variable} ${montserrat.className}`}>{children}</div>;
}
