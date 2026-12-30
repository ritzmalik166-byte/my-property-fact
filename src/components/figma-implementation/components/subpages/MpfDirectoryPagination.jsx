'use client';

import { useEffect, useId, useState } from 'react';

function buildPageList(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const mid = Math.ceil(totalPages / 2);
  let leftPages;
  let rightPages;

  if (currentPage <= mid) {
    // 3-tab centered sliding window on left: [1,2,3] at start, then [p-1, p, p+1]
    const leftStart = Math.max(1, Math.min(currentPage - 1, totalPages - 5));
    leftPages = [leftStart, leftStart + 1, leftStart + 2];
    rightPages = [totalPages - 2, totalPages - 1, totalPages];
  } else {
    // 3-tab centered sliding window on right: [totalPages-2..totalPages] at end, else [p-1, p, p+1]
    leftPages = [1, 2, 3];
    const rightStart = Math.max(4, Math.min(currentPage - 1, totalPages - 2));
    rightPages = [rightStart, rightStart + 1, rightStart + 2];
  }

  const pageSet = new Set([...leftPages, ...rightPages]);
  const sorted = Array.from(pageSet)
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const tokens = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const pageNum = sorted[i];
    if (i > 0) {
      const prev = sorted[i - 1];
      if (pageNum - prev > 1) {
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
  const jumpInputId = useId();
  const [jumpInput, setJumpInput] = useState(String(currentPage));

  useEffect(() => {
    setJumpInput(String(currentPage));
  }, [currentPage]);

  if (totalPages <= 1 && totalItems <= 0) return null;

  const pageTokens = buildPageList(currentPage, Math.max(1, totalPages));

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    if (totalPages <= 1) return;
    const parsed = parseInt(String(jumpInput).trim(), 10);
    if (!Number.isFinite(parsed)) {
      setJumpInput(String(currentPage));
      return;
    }
    const target = Math.min(totalPages, Math.max(1, parsed));
    setJumpInput(String(target));
    if (target !== currentPage) {
      onPageChange?.(target);
    }
  };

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

          <form className="mpf-page-jump" onSubmit={handleJumpSubmit}>
            <label htmlFor={jumpInputId} className="mpf-page-jump__label">
              Go to
            </label>
            <div className="mpf-page-jump__field">
              <input
                id={jumpInputId}
                type="number"
                inputMode="numeric"
                min={1}
                max={totalPages}
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                className="mpf-page-jump__input"
                aria-label={`Jump to page between 1 and ${totalPages}`}
              />
              <button type="submit" className="mpf-page-jump__btn">
                Go
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </nav>
  );
}
