import { useEffect, useState } from 'react'
import { ui } from '../i18n'
import type { Lang } from '../router'

export interface TocItem {
  id: string
  label: string
}

function readCssPixels(property: string): number | null {
  if (typeof window === 'undefined') return null
  const raw = getComputedStyle(document.documentElement).getPropertyValue(property).trim()
  if (raw.length === 0) return null
  const match = /^(-?\d*\.?\d+)(px|rem)?$/.exec(raw)
  if (match === null) return null
  const value = Number(match[1])
  if (!Number.isFinite(value)) return null
  if (match[2] === 'rem') {
    const rootSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
    return value * (Number.isFinite(rootSize) && rootSize > 0 ? rootSize : 16)
  }
  return value
}

export function TableOfContents({ items, lang }: { items: TocItem[]; lang: Lang }) {
  const [active, setActive] = useState(items[0]?.id ?? '')
  const itemKey = items.map((item) => item.id).join('|')

  useEffect(() => {
    if (items.length === 0) return
    let frame: number | null = null
    const update = () => {
      frame = null
      const header = readCssPixels('--docs-header') ?? 0
      const gap = readCssPixels('--x-space-4') ?? 16
      const probe = header + gap + 8
      let current = items[0]?.id ?? ''
      let matched = false
      for (const item of items) {
        const element = document.getElementById(item.id)
        if (element === null) continue
        if (element.getBoundingClientRect().top <= probe) {
          current = item.id
          matched = true
        } else if (matched) {
          break
        }
      }
      const last = items[items.length - 1]
      if (
        last !== undefined &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      ) {
        current = last.id
      }
      setActive(current)
    }
    const schedule = () => {
      if (frame !== null) return
      frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
    observer?.observe(document.body)
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
      observer?.disconnect()
    }
    // The id list identifies the observed sections; labels can change with language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemKey])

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
