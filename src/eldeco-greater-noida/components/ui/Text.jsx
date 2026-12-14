/**
 * Server-safe text helpers. They only emit markup; SmoothScroll animates it.
 */

/** Section heading; listed words get the accent colour. Fades in via SmoothScroll. */
export function SplitText({ as: Tag = "h2", text, className = "", italicWords = [] }) {
  const words = text.split(" ");
  return (
    <Tag className={`s3-split ${className}`}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className={italicWords.includes(word) ? "s3-italic" : undefined}>
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}

/** Body paragraph (kept as a named export for existing imports). */
export function ScrubText({ text, className = "" }) {
  return <p className={className}>{text}</p>;
}

export function Eyebrow({ children, light = false, className = "" }) {
  return (
    <span
      data-reveal
      className={`inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.32em] ${
        light ? "text-[#f9d4a1]" : "text-[#ac7b47]"
      } ${className}`}
    >
      <span className={`h-px w-8 ${light ? "bg-[#f9d4a1]" : "bg-[#ac7b47]"}`} />
      {children}
    </span>
  );
}
