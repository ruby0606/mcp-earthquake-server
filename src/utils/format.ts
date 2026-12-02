/**
 * Small formatting/statistics helpers shared by MCP tool handlers.
 * Kept free of network I/O so they can be unit tested.
 */

export function formatLat(lat: number, digits = 3): string {
  return `${Math.abs(lat).toFixed(digits)}°${lat >= 0 ? "N" : "S"}`;
}

export function formatLon(lon: number, digits = 3): string {
  return `${Math.abs(lon).toFixed(digits)}°${lon >= 0 ? "E" : "W"}`;
}

export function formatCoords(lat: number, lon: number, digits = 3): string {
  return `${formatLat(lat, digits)}, ${formatLon(lon, digits)}`;
}

/**
 * min/max/mean over the finite numbers in `values`, ignoring null/undefined/NaN
 * (USGS can return `mag: null`). Returns null when nothing is left, so callers
 * never print Infinity or NaN.
 */
export function numericStats(
  values: Array<number | null | undefined>
): { min: number; max: number; mean: number; count: number } | null {
  const nums = values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  if (nums.length === 0) return null;
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  for (const n of nums) {
    if (n < min) min = n;
    if (n > max) max = n;
    sum += n;
  }
  return { min, max, mean: sum / nums.length, count: nums.length };
}

/**
 * Path segments of a resource URI. For custom schemes such as
 * `usgs://earthquakes/day`, WHATWG URL puts "earthquakes" in the host and
 * "/day" in the pathname, so the first segment is the template variable.
 */
export function pathSegments(url: URL): string[] {
  return url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
}
