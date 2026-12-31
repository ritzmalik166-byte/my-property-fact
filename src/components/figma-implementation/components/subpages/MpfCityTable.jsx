'use client';

import { sanitizeHtml } from '@/app/_global_components/sanitize';

/**
 * Reusable unified table component for all /mpf city pages and structured data sections.
 * Matches the emerald header + gold uppercase tracking + clean hairline card layout.
 */
export default function MpfCityTable({
  columns = [],
  rows = [],
  ariaLabel = 'City data table',
  emptyText = 'No records available.',
}) {
  if (!Array.isArray(columns) || columns.length === 0) return null;

  return (
    <div className="mpf-snapshot-card">
      <div className="mpf-snapshot-scroll">
        <table className="mpf-snapshot-table" aria-label={ariaLabel}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ color: 'var(--mpf-slate-500)' }}>
                  {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={row?.id ?? idx}>
                  {columns.map((col) => (
                    <td key={col.key} className={col.cellClassName || undefined}>
                      {typeof col.render === 'function'
                        ? col.render(row, idx)
                        : row?.[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Normalizes CMS / SEO HTML blocks inside MPF City pages:
 * - Strips Google Docs / MS Word inline `style`, `<font>`, `<colgroup>`, and spacer `<br>` tags
 *   that create huge blank gaps or inconsistent black borders / black header text.
 * - Normalizes every embedded `<table>` to `.mpf-snapshot-card > .mpf-snapshot-scroll > .mpf-snapshot-table`.
 */
export function normalizeMpfCityGuideHtml(rawHtml = '') {
  if (!rawHtml || typeof rawHtml !== 'string') return '';

  // 1. Unwrap Google Docs pseudo-bold wrappers (`<strong style="font-weight:normal"...>...</strong>`)
  // before sanitizeHtml strips their inline font-weight:normal style
  let html = rawHtml.replace(
    /<strong\b[^>]*font-weight\s*:\s*(?:normal|400)\b[^>]*>([\s\S]*?)<\/strong>/gi,
    '$1'
  );

  // 2. Strip all inline style="...", <font>, and empty inline wrappers
  html = sanitizeHtml(html);

  // 3. Collapse HTML source indentation newlines/whitespace runs cleanly
  html = html.replace(/\r?\n\s*/g, ' ');

  // 4. Remove Google Docs / MS Word presentational wrapper attributes and <colgroup>
  html = html.replace(/<colgroup\b[^>]*>[\s\S]*?<\/colgroup>/gi, '');
  html = html.replace(/<\/?col\b[^>]*>/gi, '');
  html = html.replace(
    /\s+(?:class|id|dir|align|valign|border|cellpadding|cellspacing|width|height|bgcolor)\s*=\s*(["']).*?\1/gi,
    ''
  );

  // 4. Fix broken Google Docs empty opening headings like `<h2><strong><br><p>...</p>`
  html = html.replace(/<(h[1-6])\b[^>]*>\s*(?:<strong\b[^>]*>\s*)?(?:<br\s*\/?>\s*)+(?=<(p|div|h[1-6]|ul|ol|table)\b)/gi, '');

  // 5. Remove empty tags & whitespace/br-only paragraphs/headings repeatedly
  for (let i = 0; i < 3; i += 1) {
    html = html.replace(
      /<(p|div|span|strong|b|em|i|h[1-6])\b[^>]*>(?:\s|&nbsp;|&#160;|<br\s*\/?>)*<\/\1>/gi,
      ''
    );
  }

  // 6. Strip stray <br> tags sitting OUTSIDE text lines (directly before/after block elements)
  html = html.replace(
    /(<\/(?:p|div|h[1-6]|ul|ol|li|table|thead|tbody|tr|blockquote|section|article)>)\s*(?:<br\s*\/?>\s*)+/gi,
    '$1'
  );
  html = html.replace(
    /(?:<br\s*\/?>\s*)+(<(?:p|div|h[1-6]|ul|ol|li|table|thead|tbody|tr|blockquote|section|article)\b)/gi,
    '$1'
  );
  html = html.replace(/^(?:\s|<br\s*\/?>)+|(?:\s|<br\s*\/?>)+$/gi, '');
  // Limit any remaining in-paragraph consecutive <br> chains to at most one
  html = html.replace(/(?:<br\s*\/?>\s*){2,}/gi, '<br />');

  // 7. Standardize every table and wrap in responsive card shell
  html = html.replace(
    /<(table|thead|tbody|tfoot|tr|th|td)\b([^>]*)>/gi,
    (_, tag, attrs) => {
      const cleaned = String(attrs || '')
        .replace(/\s+(style|class|border|cellpadding|cellspacing|width|height|bgcolor|align|valign)\s*=\s*(["']).*?\2/gi, '')
        .replace(/\s+(border|cellpadding|cellspacing|width|height|bgcolor)\s*=\s*[^\s>]+/gi, '');
      if (tag.toLowerCase() === 'table') {
        return `<table class="mpf-snapshot-table"${cleaned}>`;
      }
      return `<${tag}${cleaned}>`;
    }
  );

  html = html.replace(/<table\b[\s\S]*?<\/table>/gi, (tableHtml) => {
    return `<div class="mpf-snapshot-card"><div class="mpf-snapshot-scroll">${tableHtml}</div></div>`;
  });

  return html.trim();
}
