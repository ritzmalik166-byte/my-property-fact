const fs = require("fs");
const path = require("path");

const EXCLUDED_PATHS_FILE = path.join(
  __dirname,
  "../data/sitemap-excluded-paths.json",
);

/**
 * Normalize a sitemap URL or pathname for exact exclusion matching without
 * collapsing internal double slashes (e.g. /projects//commercial).
 */
function normalizeExcludedSitemapPath(input) {
  if (!input || typeof input !== "string") return "";
  let value = input.trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) {
    try {
      value = new URL(value).pathname;
    } catch {
      return "";
    }
  }
  value = value.startsWith("/") ? value : `/${value}`;
  if (value.length > 1) {
    value = value.replace(/\/+$/, "") || "/";
  }
  return value.replace(/&amp;/gi, "&").replace(/%20/gi, " ").toLowerCase();
}

function loadExcludedSitemapPathSet() {
  if (!fs.existsSync(EXCLUDED_PATHS_FILE)) return new Set();
  const entries = JSON.parse(fs.readFileSync(EXCLUDED_PATHS_FILE, "utf8"));
  if (!Array.isArray(entries)) return new Set();
  return new Set(entries.map(normalizeExcludedSitemapPath).filter(Boolean));
}

const EXCLUDED_SITEMAP_PATH_SET = loadExcludedSitemapPathSet();

/** Return true when the given path or URL is in data/sitemap-excluded-paths.json. */
function isExcludedSitemapPath(input) {
  const normalized = normalizeExcludedSitemapPath(input);
  if (!normalized) return false;
  return EXCLUDED_SITEMAP_PATH_SET.has(normalized);
}

module.exports = {
  normalizeExcludedSitemapPath,
  isExcludedSitemapPath,
  EXCLUDED_SITEMAP_PATH_SET,
};

