// Deterministic pseudo-random helpers. Every value is a pure function of
// (seed, bucket index), so data is stable across refreshes and time ranges.

export function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Uniform [0,1) from three integers. */
export function rand3(a, b, c = 0) {
  let h = (a ^ Math.imul(b | 0, 0x9e3779b1) ^ Math.imul(c | 0, 0x85ebca77)) >>> 0
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d)
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

export function gaussian(u1, u2) {
  const a = Math.max(1e-12, u1)
  return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * u2)
}

/** Smooth value noise in [0,1): cosine interpolation between hashed lattice points. */
export function smoothNoise(seed, x) {
  const i = Math.floor(x)
  const f = x - i
  const a = rand3(seed, i, 7)
  const b = rand3(seed, i + 1, 7)
  const t = (1 - Math.cos(f * Math.PI)) / 2
  return a * (1 - t) + b * t
}

/** Poisson sample from a uniform source (normal approximation for big lambda). */
export function poisson(lambda, u1, u2) {
  if (lambda <= 0) return 0
  if (lambda > 40) return Math.max(0, Math.round(lambda + Math.sqrt(lambda) * gaussian(u1, u2)))
  const L = Math.exp(-lambda)
  let k = 0
  let p = 1
  // inverse-CDF walk using u1
  let cdf = L
  p = L
  while (u1 > cdf && k < 200) {
    k++
    p *= lambda / k
    cdf += p
  }
  return k
}
