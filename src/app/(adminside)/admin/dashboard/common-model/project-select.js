"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import "./project-select.css";

const MAX_VISIBLE = 80;

/**
 * Searchable project dropdown for admin forms.
 * options: [{ id, projectName }] — hint(option) may return a short tag shown on the right.
 */
export default function ProjectSelect({
  options = [],
  value,
  onChange,
  disabled = false,
  invalid = false,
  placeholder = "Select Project",
  hint,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);

  const selected = useMemo(
    () => options.find((item) => String(item.id) === String(value)) || null,
    [options, value],
  );

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return options;
    return options.filter((item) =>
      (item.projectName ?? "").toLowerCase().includes(term),
    );
  }, [options, query]);

  const visible = matches.slice(0, MAX_VISIBLE);

  useEffect(() => {
    if (!open) return undefined;
    searchRef.current?.focus();
    const closeOnOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    listRef.current
      ?.querySelector(".is-active")
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const pick = (item) => {
    onChange?.(item.id, item);
    setOpen(false);
    setQuery("");
  };

  const onSearchKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, visible.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      // Never let Enter submit the surrounding form
      e.preventDefault();
      if (visible[activeIndex]) pick(visible[activeIndex]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`admin-project-select${open ? " is-open" : ""}${invalid ? " is-invalid" : ""}${disabled ? " is-disabled" : ""}`}
    >
      <button
        type="button"
        className="admin-project-select__trigger"
        onClick={() => setOpen((prev) => !prev)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span
          className={`admin-project-select__value${selected ? "" : " is-placeholder"}`}
        >
          {selected ? selected.projectName : placeholder}
        </span>
        <span className="admin-project-select__chevron" aria-hidden="true" />
      </button>
      {open && (
        <div className="admin-project-select__panel">
          <input
            ref={searchRef}
            type="text"
            className="admin-project-select__search"
            placeholder="Search project by name…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onSearchKeyDown}
            aria-label="Search project"
            autoComplete="off"
          />
          <ul className="admin-project-select__list" role="listbox" ref={listRef}>
            {visible.map((item, index) => {
              const tag = hint ? hint(item) : "";
              const isSelected = String(item.id) === String(value);
              return (
                <li
                  key={item.id}
                  role="option"
                  aria-selected={isSelected}
                  className={`admin-project-select__option${index === activeIndex ? " is-active" : ""}${isSelected ? " is-selected" : ""}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => pick(item)}
                >
                  <span className="admin-project-select__option-name">
                    {item.projectName}
                  </span>
                  {tag ? (
                    <span className="admin-project-select__option-tag">{tag}</span>
                  ) : null}
                </li>
              );
            })}
            {visible.length === 0 && (
              <li className="admin-project-select__empty">
                {options.length ? "No project matches your search" : "No projects loaded"}
              </li>
            )}
          </ul>
          {matches.length > MAX_VISIBLE && (
            <div className="admin-project-select__more">
              Showing {MAX_VISIBLE} of {matches.length} — type to narrow down
            </div>
          )}
        </div>
      )}
    </div>
  );
}
