const base = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`

export const siteBase = base

export function siteHref(path: string): string {
  return `${base.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`
}

export function stripBase(pathname: string): string {
  const prefix = base.replace(/\/$/, '')
  if (prefix !== '' && pathname.startsWith(prefix)) {
    const rest = pathname.slice(prefix.length)
    return rest === '' ? '/' : rest
  }
  return pathname === '' ? '/' : pathname
}

export function rewriteMarkdownLinks(source: string): string {
  return source.replace(/\]\((\/[^)\s]+)\)/g, (match, path: string) =>
    path.startsWith(siteBase) ? match : `](${siteHref(path)})`,
  )
}
