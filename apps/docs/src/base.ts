function normalizeBase(value: string | undefined): string {
  const raw = value !== undefined && value.length > 0 ? value : '/'
  const leading = raw.startsWith('/') ? raw : `/${raw}`
  return leading.endsWith('/') ? leading : `${leading}/`
}

export const siteBase = normalizeBase(import.meta.env.BASE_URL)
export const basePrefix = siteBase === '/' ? '' : siteBase.slice(0, -1)

export function siteHref(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (basePrefix === '') return normalized
  const pathname = normalized.split(/[?#]/, 1)[0] ?? normalized
  if (pathname === basePrefix || pathname.startsWith(`${basePrefix}/`)) return normalized
  return `${basePrefix}${normalized}`
}

export function siteRouteHref(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return basePrefix === '' ? normalized : `${basePrefix}${normalized}`
}

export function stripBase(pathname: string): string {
  const clean = pathname === '' ? '/' : pathname
  if (basePrefix === '') return clean
  if (clean === basePrefix) return '/'
  if (clean.startsWith(`${basePrefix}/`)) {
    const rest = clean.slice(basePrefix.length)
    return rest === '' ? '/' : rest
  }
  if (clean.startsWith(`${basePrefix}?`) || clean.startsWith(`${basePrefix}#`)) {
    return `/${clean.slice(basePrefix.length)}`
  }
  return clean
}

export function hasSiteBase(pathname: string): boolean {
  if (basePrefix === '') return pathname.startsWith('/')
  return pathname === basePrefix || pathname.startsWith(`${basePrefix}/`)
}

export function rewriteMarkdownLinks(source: string): string {
  return source.replace(/\]\((\/[^)\s]+)\)/g, (match, path: string) => {
    const pathname = path.split(/[?#]/, 1)[0] ?? path
    return hasSiteBase(pathname) ? match : `](${siteHref(path)})`
  })
}
