const KEPT_ATTRIBUTES = new Set([
  "href", "target", "rel", "title", "src", "alt", "width", "height",
  "colspan", "rowspan", "scope", "start", "loading",
]);
const VOID_TAGS = new Set(["br", "img", "hr", "col", "wbr", "input", "source"]);
/** Carry no meaning of their own once inline styles are gone. */
const UNWRAPPED_TAGS = new Set(["span", "font"]);
const BOLD_TAGS = new Set(["strong", "b"]);
const HEADING = /^h[1-6]$/;

function readAttributes(source) {
  const attributes = [];
  for (const match of source.matchAll(
    /([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g,
  )) {
    attributes.push([match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? ""]);
  }
  return attributes;
}

function buildAttributes(tag, attributes, style) {
  const kept = attributes
    // Pasted tables carry fixed px widths that only make sense in the source document.
    .filter(
      ([name]) =>
        KEPT_ATTRIBUTES.has(name) &&
        !(name === "width" && tag !== "img") &&
        !(name === "height" && tag !== "img"),
    )
    .map(([name, value]) => ` ${name}="${value.replace(/"/g, "&quot;")}"`)
    .join("");
  const align = style.match(/(?:^|;)\s*text-align\s*:\s*(center|right)/i)?.[1];
  return align ? `${kept} style="text-align:${align.toLowerCase()}"` : kept;
}

/**
 * Shrink HTML pasted from Google Docs / Word / ChatGPT: drops inline styles, ids,
 * classes and wrapper spans, while keeping text, links, tables, images and the
 * bold / italic emphasis those styles expressed. Typography comes from site CSS.
 */
export function compactRichTextHtml(html) {
  if (!html) return "";

  const stack = [];
  let out = "";
  let last = 0;
  const source = String(html).replace(/<!--[\s\S]*?-->/g, "");

  for (const match of source.matchAll(
    /<(\/?)([a-z][a-z0-9]*)\b((?:"[^"]*"|'[^']*'|[^"'>])*)>/gi,
  )) {
    out += source.slice(last, match.index);
    last = match.index + match[0].length;

    const [raw, slash, name, attributeSource] = match;
    const tag = name.toLowerCase();

    if (slash) {
      const index = stack.map((entry) => entry.tag).lastIndexOf(tag);
      if (index === -1) {
        if (!UNWRAPPED_TAGS.has(tag) && !BOLD_TAGS.has(tag)) out += raw;
        continue;
      }
      out += stack[index].close;
      stack.splice(index, 1);
      continue;
    }

    const attributes = readAttributes(attributeSource);
    const style = attributes.find(([key]) => key === "style")?.[1] || "";

    if (VOID_TAGS.has(tag)) {
      out += `<${tag}${buildAttributes(tag, attributes, style)}>`;
      continue;
    }

    if (UNWRAPPED_TAGS.has(tag) || BOLD_TAGS.has(tag)) {
      const weight = style.match(/font-weight\s*:\s*([a-z0-9]+)/i)?.[1]?.toLowerCase();
      const isBoldWeight = weight === "bold" || Number(weight) >= 600;
      const inBold = stack.some(
        (entry) => HEADING.test(entry.tag) || entry.tag === "th" || entry.bold,
      );
      const bold =
        !inBold && (BOLD_TAGS.has(tag) ? !weight || isBoldWeight : isBoldWeight);
      const italic =
        /font-style\s*:\s*italic/i.test(style) && !stack.some((entry) => entry.italic);
      out += `${bold ? "<strong>" : ""}${italic ? "<em>" : ""}`;
      stack.push({
        tag,
        bold,
        italic,
        close: `${italic ? "</em>" : ""}${bold ? "</strong>" : ""}`,
      });
      continue;
    }

    out += `<${tag}${buildAttributes(tag, attributes, style)}>`;
    stack.push({ tag, close: `</${tag}>` });
  }
  out += source.slice(last);

  // Blank lines from the editor; paragraph spacing comes from site CSS.
  out = out.replace(/<p>(?:\s|&nbsp;|<br>)*<\/p>/gi, "");

  let previous;
  do {
    previous = out;
    out = out.replace(/<(p|strong|em|b|i|u|h[1-6])>\s*<\/\1>/gi, "");
  } while (out !== previous);

  return out.replace(/[ \t]*\n\s*/g, "\n").trim();
}
