import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

export const metadata = {
  title: "Contact Us | Get in Touch with MyPropertyFact",
  description: "Have questions or need assistance? Contact MyPropertyFact for inquiries about property trends, insights, or partnerships. We’re here to help!",

  keywords: [
  "contact MyPropertyFact",
  "MyPropertyFact customer care",
  "MyPropertyFact phone number",
  "MyPropertyFact email address",
  "real estate consultant in Noida",
  "property advisor in Delhi NCR",
  "book a site visit",
  "property enquiry",
  "talk to a property expert",
  "real estate portal contact details",
],

  alternates: {
    canonical: "/contact-us",
  },
  ...buildSocialMetadata({
    title: "Contact Us | Get in Touch with MyPropertyFact",
    description:
      "Have questions or need assistance? Contact MyPropertyFact for inquiries about property trends, insights, or partnerships. We’re here to help!",
    path: "/contact-us",
  }),
};

export default function ContactUsRootLayout({ children }) {
  return (
    <>{children}</>
  )
}