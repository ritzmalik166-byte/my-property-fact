"use client";
import { useEffect, useRef, useState } from "react";
import "./admin-search-button.css";

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

/**
 * Header search: a button that opens into a text box. Typing reports the
 * trimmed term through onSearch (debounced); the cross or Escape clears it.
 */
export default function AdminSearchButton({
  onSearch,
  placeholder = "Type to search…",
  label = "Search",
  debounceMs = 300,
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const inputRef = useRef(null);
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const timer = setTimeout(() => onSearchRef.current?.(text.trim()), debounceMs);
    return () => clearTimeout(timer);
  }, [text, debounceMs]);

  const close = () => {
    setText("");
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        type="button"
        className="admin-header-btn admin-header-btn--export"
        onClick={() => setOpen(true)}
      >
        <span style={{ marginRight: 6, display: "inline-flex" }}>
          <SearchIcon />
        </span>
        {label}
      </button>
    );
  }

  return (
    <div className="admin-search-btn">
      <div className="admin-search-btn__field">
        <SearchIcon />
        <input
          ref={inputRef}
          type="text"
          value={text}
          placeholder={placeholder}
          aria-label={label}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
          onBlur={() => {
            if (!text.trim()) close();
          }}
        />
        <button
          type="button"
          className="admin-search-btn__clear"
          aria-label="Clear search"
          onMouseDown={(e) => e.preventDefault()}
          onClick={close}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
}
