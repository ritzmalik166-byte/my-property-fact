'use client';

function buildPageList(currentPage, totalPages) {
  if (totalPages <= 11) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const pageSet = new Set();

  // First 5 pages
  for (let p = 1; p <= Math.min(5, totalPages); p += 1) {
    pageSet.add(p);
  }

  // Neighbors around current page so mid-range navigation remains smooth
  for (let p = Math.max(1, currentPage - 1); p <= Math.min(totalPages, currentPage + 1); p += 1) {
    pageSet.add(p);
  }

  // Last 5 pages
  for (let p = Math.max(1, totalPages - 4); p <= totalPages; p += 1) {
    pageSet.add(p);
  }

  const sorted = Array.from(pageSet).sort((a, b) => a - b);
  const tokens = [];

  for (let i = 0; i < sorted.length; i += 1) {
    const pageNum = sorted[i];
    if (i > 0) {
      const prev = sorted[i - 1];
      if (pageNum - prev === 2) {
        tokens.push(prev + 1);
      } else if (pageNum - prev > 2) {
        tokens.push(`ellipsis-${prev}-${pageNum}`);
      }
    }
    tokens.push(pageNum);
  }

  return tokens;
}

export default function MpfDirectoryPagination({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  itemLabel = 'Projects',
  onPageChange,
  variant = 'directory',
}) {
  if (totalPages <= 1 && totalItems <= 0) return null;

  const pageTokens = buildPageList(currentPage, Math.max(1, totalPages));

  return (
    <nav className="mpf-dir-pagination" aria-label="Pagination">
      <div className="mpf-dir-pagination__info">
        Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
        {variant === 'directory' ? (
          <>
            {' '}
            &bull; {totalItems} {itemLabel}
          </>
        ) : null}
      </div>

      {totalPages > 1 ? (
        <div className="mpf-dir-pagination__controls">
          <button
            type="button"
            className="mpf-page-btn"
            disabled={currentPage <= 1}
            onClick={() => onPageChange?.(currentPage - 1)}
          >
            Prev
          </button>

          {pageTokens.map((token, idx) =>
            typeof token === 'string' ? (
              <span key={`${token}-${idx}`} className="mpf-page-ellipsis" aria-hidden="true">
                ...
              </span>
            ) : (
              <button
                key={token}
                type="button"
                className={`mpf-page-btn ${currentPage === token ? 'is-active' : ''}`}
                aria-current={currentPage === token ? 'page' : undefined}
                onClick={() => onPageChange?.(token)}
              >
                {token}
              </button>
            )
          )}

          <button
            type="button"
            className="mpf-page-btn mpf-page-btn--next"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange?.(currentPage + 1)}
          >
            Next &raquo;
          </button>
        </div>
      ) : null}
    </nav>
  );
}
