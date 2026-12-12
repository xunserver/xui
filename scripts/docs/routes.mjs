const GUIDE_ROUTES = [
  '/guides/installation/',
  '/guides/theming/',
  '/guides/ai/',
  '/guides/data-grid/',
]

export function docRoutes(componentSlugs) {
  const zh = [
    '/',
    '/components/',
    ...componentSlugs.map((slug) => `/components/${slug}/`),
    ...GUIDE_ROUTES,
    '/live-demo/',
    '/design-system/',
  ]
  const en = zh.map((route) => (route === '/' ? '/en/' : `/en${route}`))
  return { zh, en }
}
