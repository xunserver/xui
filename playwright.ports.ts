export const PLAYWRIGHT_BASE_PORTS = {
  vite: 4173,
  noTailwind: 4174,
  company: 4175,
  visual: 4176,
  visualDev: 5176,
  terminal: 4180,
  docs: 4190,
  next: 3100,
} as const

export type PlaywrightServerName = keyof typeof PLAYWRIGHT_BASE_PORTS

export const PORT_OFFSET_STEP = 3_000
export const PORT_OFFSET_MAX = 60_000

export function parsePortOffset(raw: string | undefined): number {
  const text = raw ?? '0'
  if (!/^\d+$/.test(text)) {
    throw new Error(
      `XUI_PW_PORT_OFFSET must be a non-negative decimal integer multiple of ${PORT_OFFSET_STEP} ` +
        `(0, 3000, 6000, … ${PORT_OFFSET_MAX}), received ${JSON.stringify(raw)}.`,
    )
  }
  const offset = Number(text)
  if (offset > PORT_OFFSET_MAX || offset % PORT_OFFSET_STEP !== 0) {
    throw new Error(
      `XUI_PW_PORT_OFFSET must be a multiple of ${PORT_OFFSET_STEP} between 0 and ${PORT_OFFSET_MAX} ` +
        `(0, 3000, 6000, … ${PORT_OFFSET_MAX}), received ${JSON.stringify(raw)}.`,
    )
  }
  return offset
}

export function portsForOffset(offset: number): Record<PlaywrightServerName, number> {
  return Object.fromEntries(
    Object.entries(PLAYWRIGHT_BASE_PORTS).map(([name, base]) => [name, base + offset]),
  ) as Record<PlaywrightServerName, number>
}
