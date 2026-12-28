import { sanitizeHtml } from "@/app/_global_components/sanitize";
import ListingSeoExpandShell from "./ListingSeoExpandShell";

export default function ListingPageSeoContent({ content }) {
  const html = sanitizeHtml(String(content?.content || "").trim());
  if (!html) return null;

  return (
    <ListingSeoExpandShell>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </ListingSeoExpandShell>
  );
}
