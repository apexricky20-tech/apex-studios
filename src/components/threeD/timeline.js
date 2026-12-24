// The build, as one number: scroll progress p (0 to 1) says how far the room has got.
export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// p where each chapter begins. Chapters match the "How we deliver" steps.
export const CHAPTER_STARTS = [0, 0.3, 0.68]
export const chapterAt = (p) => CHAPTER_STARTS.reduce((found, start, i) => (p >= start ? i : found), 0)

// What the room looks like at p. i and n stagger the parts so they land one after another.
export function buildState(p, i = 0, n = 1) {
  const start = 0.34 + (i / Math.max(1, n - 1)) * 0.18
  const solid = smooth(start, start + 0.1, p)
  return {
    solid,
    apart: smooth(0.14, 0.3, p) * (1 - solid),
    finish: smooth(0.66, 0.8, p),
    evening: smooth(0.82, 0.96, p),
    lines: 1 - 0.95 * smooth(0.64, 0.8, p),
  }
}

// The fixed looks offered in "Try it".
export const LOOKS = {
  finished: { solid: 1, apart: 0, finish: 1, lines: 0 },
  clay: { solid: 1, apart: 0, finish: 0, lines: 0.12 },
  wireframe: { solid: 0, apart: 0, finish: 0, lines: 1 },
  apart: { solid: 1, apart: 1, finish: 1, lines: 0.35 },
}
