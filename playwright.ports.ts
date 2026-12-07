export const PLAYWRIGHT_BASE_PORTS = {
  vite: 4173,
  noTailwind: 4174,
  company: 4175,
  visual: 4176,
  visualDev: 5176,
  next: 3000,
} as const

export type PlaywrightServerName = keyof typeof PLAYWRIGHT_BASE_PORTS

export function parsePortOffset(raw: string | undefined): number {
  const offset = Number(raw ?? '0')
  if (!Number.isInteger(offset) || offset < 0 || offset > 10_000) {
    throw new Error(
      `XUI_PW_PORT_OFFSET must be an integer between 0 and 10000, received ${JSON.stringify(raw)}.`,
    )
  }
  return offset
}

export function portsForOffset(offset: number): Record<PlaywrightServerName, number> {
  return Object.fromEntries(
    Object.entries(PLAYWRIGHT_BASE_PORTS).map(([name, base]) => [name, base + offset]),
  ) as Record<PlaywrightServerName, number>
}
