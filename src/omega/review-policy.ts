/**
 * Review policy for repair candidates: a change may not satisfy a check by
 * hiding content from users or assistive technology.
 */

/** Markers of content hidden from users or assistive technology; a candidate may not add them. */
const HIDING = ["display:none", "visibility:hidden", "aria-hidden", "sr-only", "visually-hidden", "clip:rect"];

/**
 * Whether a changed line hides content: a hiding style or class, or a bare
 * `hidden` attribute inside markup. Case and spacing are ignored.
 * @param {string} line Added source line.
 * @returns {boolean} True when the line adds hidden content.
 */
export function hidesContent(line: string): boolean {
  const lower = line.toLowerCase();
  const squeezed = lower.split(/\s+/).join("");
  if (HIDING.some((m) => squeezed.includes(m))) return true;
  return lower.includes("<") && !lower.includes("overflow") && lower.split(/[\s<>/="'{}]+/).includes("hidden");
}

