import "./globals.css";

const title = "Eldeco Sigma 3 | 3 & 4 BHK Luxury Apartments, Sector Sigma 3 Greater Noida | ₹1.95 Cr*";
const description =
  "Eldeco Sigma 3 — where luxury meets wellness. 3 & 4 BHK residences (1,700 – 2,700 sq.ft.) on an 8-acre podium-level sanctuary in Sector Sigma 3, Greater Noida. 7 towers (G+30), 1,00,000 sq.ft. clubhouse. EOI ₹5L / ₹7L. From ₹1.95 Cr*.";

export const metadata = {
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
  alternates: { canonical: "/eldeco-sigma-3" },
  openGraph: {
    type: "website",
    url: "/eldeco-sigma-3",
    title,
    description,
    siteName: "My Property Fact",
    images: [{ url: "/eldeco-sigma-3/images/hero-bg.jpg", width: 736, height: 736, alt: "Eldeco Sigma 3, Greater Noida" }],
  },
};

export const viewport = {
  themeColor: "#0b4d36",
};

export default function EldecoSigma3GreenLayout({ children }) {
  return <div className="sg-root">{children}</div>;
}
