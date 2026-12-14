import { Suspense } from "react";
import AccountPageClient from "./AccountPageClient";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

const accountTitle = "My activity | My Property Fact";
const accountDescription =
  "See properties you have viewed and shortlisted on My Property Fact.";

export const metadata = {
  title: accountTitle,
  description: accountDescription,
  alternates: {
    canonical: "/account",
  },
  ...buildSocialMetadata({
    title: accountTitle,
    description: accountDescription,
    path: "/account",
  }),
};

export default function AccountPage() {
  return (
    <Suspense fallback={<main className="mpf-account-page" />}>
      <AccountPageClient />
    </Suspense>
  );
}
