export function clampColumnWidth(width: number, min: number, max: number): number {
  const effectiveMin = Number.isFinite(min) ? min : 0
  const effectiveMax = Number.isFinite(max) ? Math.max(max, effectiveMin) : effectiveMin
  if (!Number.isFinite(width)) {
    return width === Number.POSITIVE_INFINITY ? effectiveMax : effectiveMin
  }
  return Math.min(effectiveMax, Math.max(effectiveMin, width))
}
