function decodeHeadingEntities(value) {
  const entities = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: '"',
    "#39": "'",
    "#x27": "'",
  };
  return value.replace(/&([a-z]+|#\d+|#x[0-9a-f]+);/gi, (entity, key) =>
    entities[key.toLowerCase()] ?? entity,
  );
}

/**
 * Rich-text bodies often repeat the article title as <h1>. We already render one
 * <h1> above the body; demoting embedded h1 → h2 fixes duplicate-H1 SEO issues.
 */
export function demoteBodyH1ToH2(html) {
  if (html == null || typeof html !== "string" || html === "") return html;
  return html
    .replace(/<h1\b([^>]*)>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>");
}

/**
 * Parse the CMS HTML, assign a stable slug `id` to every <h2>, and return the
 * transformed HTML plus an ordered Table-of-Contents list `{ id, text }[]`.
 */
export function buildToc(html) {
  if (!html || typeof html !== "string") return { html: html || "", toc: [] };
  const toc = [];
  const usedIds = new Set();

  const baseSlug = (text) => {
    const raw = text
      .toLowerCase()
      .replace(/<[^>]+>/g, " ")
      .replace(/&[a-z]+;/gi, " ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return raw || "section";
  };

  const uniqueSlug = (text) => {
    const base = baseSlug(text);
    let id = base;
    let i = 2;
    while (usedIds.has(id)) {
      id = `${base}-${i++}`;
    }
    usedIds.add(id);
    return id;
  };

  const transformed = html.replace(
    /<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi,
    (match, attrs, inner) => {
      const plain = inner
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
      const headingText = decodeHeadingEntities(plain);
      if (!headingText) return match;

      const existingId = /\bid\s*=\s*["']([^"']+)["']/i.exec(attrs);
      let id;
      if (existingId) {
        id = existingId[1];
        usedIds.add(id);
        toc.push({ id, text: headingText });
        return match;
      }
      id = uniqueSlug(headingText);
      toc.push({ id, text: headingText });
      return `<h2${attrs} id="${id}">${inner}</h2>`;
    },
  );

  return { html: transformed, toc };
}

export function wrapTablesInHtml(html) {
  if (html == null || typeof html !== "string" || html === "") return html;
  return html.replace(
    /<table\b[^>]*>[\s\S]*?<\/\s*table\s*>/gi,
    (...args) => {
      const match = args[0];
      const full = args[args.length - 1];
      const offset = args[args.length - 2];
      const before = full.slice(Math.max(0, offset - 200), offset);
      if (/<div[^>]*\bblogDetailTableScroll\b[^>]*>\s*$/i.test(before)) {
        return match;
      }
      return `<div class="blogDetailTableScroll" data-btw="1">${match}</div>`;
    },
  );
}

