'use client';

function buildPageList(currentPage, totalPages) {
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  if (start > 2) pages.push('ellipsis-left');
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push('ellipsis-right');
  pages.push(totalPages);
  return pages;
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
