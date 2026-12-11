/**
 * Work around a next/font crash during `next build`:
 *
 *   An error occurred in `next/font`.
 *   TypeError: Cannot read properties of null (reading '1')
 *     at .../next/dist/compiled/@next/font/dist/google/loader.js:122
 *
 * Google Fonts sometimes serves font files from URLs with no file extension
 * (e.g. https://fonts.gstatic.com/l/font?kit=...). next/font reads the
 * extension with a regex and indexes the result without a null check, so the
 * build fails even though the font downloaded fine. Not fixed as of
 * next@15.5.29.
 *
 * This script runs as `prebuild` (before every `npm run build`, after the
 * source is copied — the Dockerfile installs before copying scripts/) and makes the loader fall back to "woff2"
 * (the format Google serves to the Chrome user agent next/font uses).
 * It is idempotent and does nothing if the code has already changed upstream.
 */
const fs = require("fs");
const path = require("path");

const LOADER = path.join(
  __dirname,
  "..",
  "node_modules",
  "next",
  "dist",
  "compiled",
  "@next",
  "font",
  "dist",
  "google",
  "loader.js",
);

const ORIGINAL = "const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];";
const PATCHED =
  "const ext = (/\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl) || [null, \"woff2\"])[1];";

try {
  if (!fs.existsSync(LOADER)) {
    console.log("[patch-next-font-loader] next/font loader not found — skipped");
    process.exit(0);
  }
  const src = fs.readFileSync(LOADER, "utf8");
  if (src.includes(PATCHED)) {
    console.log("[patch-next-font-loader] already patched");
  } else if (src.includes(ORIGINAL)) {
    fs.writeFileSync(LOADER, src.replace(ORIGINAL, PATCHED));
    console.log("[patch-next-font-loader] patched extensionless Google font URL handling");
  } else {
    console.log("[patch-next-font-loader] loader code changed upstream — no patch needed");
  }
} catch (err) {
  // Never fail the install because of this helper.
  console.warn("[patch-next-font-loader] skipped:", err.message);
}
