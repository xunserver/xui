import { useEffect, useState } from 'react'
import { ui } from '../i18n'
import type { Lang } from '../router'

export interface TocItem {
  id: string
  label: string
}

export function TableOfContents({ items, lang }: { items: TocItem[]; lang: Lang }) {
  const [active, setActive] = useState(items[0]?.id ?? '')

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((heading): heading is HTMLElement => heading !== null)
    if (headings.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target.id !== undefined) setActive(visible[0].target.id)
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: [0, 1] },
    )
    for (const heading of headings) observer.observe(heading)
    return () => observer.disconnect()
  }, [items])

  if (items.length === 0) return null
  return (
    <nav className="docs-toc" aria-label={ui(lang).onThisPage} data-testid="docs-toc">
      <p className="docs-toc-heading">{ui(lang).onThisPage}</p>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} aria-current={active === item.id ? 'location' : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
