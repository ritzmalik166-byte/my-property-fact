import { cache } from "react";
import Providers from "./providers/Providers";
import { SiteDataProvider } from "./contexts/SiteDataContext";
import { packRows } from "@/lib/packRows";
import { fetchSiteMetaFromApi } from "./siteData/fetchSiteDataApi";

const getSiteMetaForRootLayout = cache(async () => {
  try {
    const meta = await fetchSiteMetaFromApi({ includeBuilders: false });
    return { ...meta, cityList: packRows(meta.cityList) };
  } catch (err) {
    console.error("Server site meta fetch failed:", err);
    return null;
  }
});

export default async function SiteDataShell({ children }) {
  const initialSiteData = await getSiteMetaForRootLayout();

  return (
    <Providers>
      <SiteDataProvider initialData={initialSiteData}>{children}</SiteDataProvider>
    </Providers>
  );
}
