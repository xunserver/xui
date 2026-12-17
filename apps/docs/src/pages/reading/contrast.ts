export type Rgb = [number, number, number]

export function hexToRgb(hex: string): Rgb | null {
  const value = hex.trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{3}$/.test(value)) {
    return [
      Number.parseInt(value[0]! + value[0]!, 16),
      Number.parseInt(value[1]! + value[1]!, 16),
      Number.parseInt(value[2]! + value[2]!, 16),
    ]
  }
  if (/^[0-9a-fA-F]{6}$/.test(value)) {
    return [
      Number.parseInt(value.slice(0, 2), 16),
      Number.parseInt(value.slice(2, 4), 16),
      Number.parseInt(value.slice(4, 6), 16),
    ]
  }
  return null
}

export function relativeLuminance([red, green, blue]: Rgb): number {
  const channel = (value: number) => {
    const normalized = value / 255
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
}

export function contrastRatio(first: string, second: string): number | null {
  const a = hexToRgb(first)
  const b = hexToRgb(second)
  if (a === null || b === null) return null
  const firstLuminance = relativeLuminance(a)
  const secondLuminance = relativeLuminance(b)
  return (
    (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
  )
}
