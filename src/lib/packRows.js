/**
 * Column-packed lists for server -> client props.
 *
 * Next.js serializes client props into the HTML, so a list of N objects repeats
 * every key name N times. Packing sends each key once: { k: [keys], r: [[values]] }.
 * Pack in the server component, unpack (memoized) in the client component.
 */
export function packRows(list) {
  if (!Array.isArray(list) || list.length < 2) return list;
  if (list.some((row) => !row || typeof row !== "object" || Array.isArray(row))) {
    return list;
  }

  const keys = [];
  const seen = new Set();
  list.forEach((row) => {
    Object.keys(row).forEach((key) => {
      if (seen.has(key) || row[key] == null) return;
      seen.add(key);
      keys.push(key);
    });
  });

  return { k: keys, r: list.map((row) => keys.map((key) => row[key] ?? null)) };
}

/** Inverse of packRows. Plain arrays pass through; null cells become absent keys. */
export function unpackRows(packed) {
  if (!packed || !Array.isArray(packed.k) || !Array.isArray(packed.r)) return packed;

  return packed.r.map((values) => {
    const row = {};
    packed.k.forEach((key, index) => {
      if (values[index] != null) row[key] = values[index];
    });
    return row;
  });
}
