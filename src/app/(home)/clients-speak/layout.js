import ClientsSpeak from "./page";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

export const metadata = {
  title: "Clients Speak",
  description: "Clients speak",
  alternates: {
    canonical: "/clients-speak",
  },
  ...buildSocialMetadata({
    title: "Clients Speak",
    description: "Clients speak",
    path: "/clients-speak",
  }),
};

export default function ClientsSpeakLayout() {
  return (
    <>
      <ClientsSpeak />
    </>
  );
}
