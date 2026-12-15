import "./globals.css";

const title = "Eldeco New Launch Greater Noida | 3 & 4 BR Life-Rich Homes from ₹1.89 Cr*";
const description =
  "Eldeco Group's new launch in Greater Noida — spacious 3 & 4 BR homes in 7 standalone towers across 7.5 acres, with 4.42 acres of landscaped greens, all corner residences and just 4 homes per floor. Starting at ₹1.89 Cr*.";

export const metadata = {
  title,
  description,
  keywords: [
    "Eldeco new launch Greater Noida",
    "Eldeco Greater Noida",
    "3 BHK flats Greater Noida",
    "4 BHK apartments Greater Noida",
  ],
  alternates: { canonical: "/eldeco-greater-noida" },
  openGraph: {
    type: "website",
    url: "/eldeco-greater-noida",
    title,
    description,
    siteName: "My Property Fact",
    images: [{ url: "/eld-g-noida/images/hero-bg.jpg", width: 736, height: 736, alt: "Eldeco New Launch, Greater Noida" }],
  },
};

export const viewport = {
  themeColor: "#0b4d36",
};

export default function EldecoGreaterNoidaLayout({ children }) {
  return <div className="sg-root">{children}</div>;
}
