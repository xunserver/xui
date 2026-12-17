import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react'

export type CodeLanguage = 'tsx' | 'css' | 'bash' | 'html' | 'text'

const TS_KEYWORDS = new Set([
  'as',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'default',
  'else',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'from',
  'function',
  'if',
  'import',
  'in',
  'instanceof',
  'interface',
  'let',
  'new',
  'null',
  'of',
  'return',
  'switch',
  'throw',
  'true',
  'try',
  'type',
  'typeof',
  'undefined',
  'var',
  'while',
])

const IDENTIFIER_START = /[A-Za-z_$]/
const IDENTIFIER_PART = /[A-Za-z0-9_$-]/
const DIGIT = /[0-9]/

export function detectLanguage(code: string, hint?: string): CodeLanguage {
  const explicit = hint?.trim().toLowerCase()
  if (explicit !== undefined && explicit.length > 0) {
    if (explicit === 'tsx' || explicit === 'ts' || explicit === 'jsx' || explicit === 'js') {
      return 'tsx'
    }
    if (explicit === 'css') return 'css'
    if (explicit === 'bash' || explicit === 'sh' || explicit === 'shell') return 'bash'
    if (explicit === 'html' || explicit === 'xml') return 'html'
  }
  const trimmed = code.trimStart()
  if (/^(pnpm|npm|yarn|npx|node|git)\s/.test(trimmed)) return 'bash'
  if (
    /^@import\b|^@layer\b|^@media\b/.test(trimmed) ||
    /^[.#a-z-]+\s*\{/m.test(trimmed)
  ) {
    return 'css'
  }
  if (/^</.test(trimmed) && /<\/?[a-z][\w-]*/i.test(trimmed)) return 'html'
  if (
    /\b(import|export|function|const|return|interface|type)\b/.test(code) &&
    /[<>(]/.test(code)
  ) {
    return 'tsx'
  }
  return 'text'
}

type HighlightKind = 'comment' | 'string' | 'keyword' | 'number' | 'tag' | 'at-rule'

interface HighlightMatch {
  kind: HighlightKind
  start: number
  end: number
}

function isTagContext(code: string, index: number): boolean {
  let cursor = index - 1
  while (cursor >= 0 && /\s/.test(code[cursor] ?? '')) cursor -= 1
  if (cursor < 0) return false
  return code[cursor] === '<' || code[cursor] === '/'
}

function scanMatches(code: string, language: CodeLanguage): HighlightMatch[] {
  const matches: HighlightMatch[] = []
  let index = 0
  while (index < code.length) {
    const char = code[index] ?? ''
    const next = code[index + 1] ?? ''

    if (char === '/' && next === '/') {
      let end = code.indexOf('\n', index + 2)
      if (end === -1) end = code.length
      matches.push({ kind: 'comment', start: index, end })
      index = end
      continue
    }
    if (char === '/' && next === '*') {
      const close = code.indexOf('*/', index + 2)
      const end = close === -1 ? code.length : close + 2
      matches.push({ kind: 'comment', start: index, end })
      index = end
      continue
    }
    if (char === "'" || char === '"' || char === '`') {
      let end = index + 1
      while (end < code.length) {
        const current = code[end] ?? ''
        if (current === '\\') {
          end += 2
          continue
        }
        if (current === char) {
          end += 1
          break
        }
        if (current === '\n' && char !== '`') break
        end += 1
      }
      const bounded = Math.min(end, code.length)
      matches.push({ kind: 'string', start: index, end: bounded })
      index = bounded
      continue
    }
    if (char === '@' && (language === 'css' || language === 'tsx' || language === 'html')) {
      let end = index + 1
      while (end < code.length && IDENTIFIER_PART.test(code[end] ?? '')) end += 1
      if (end > index + 1) {
        matches.push({ kind: 'at-rule', start: index, end })
        index = end
        continue
      }
    }
    if (language === 'html' && char === '<') {
      let end = index + 1
      while (end < code.length && IDENTIFIER_PART.test(code[end] ?? '')) end += 1
      if (end > index + 1) {
        matches.push({ kind: 'tag', start: index, end })
        index = end
        continue
      }
    }
    if (IDENTIFIER_START.test(char)) {
      let end = index + 1
      while (end < code.length && IDENTIFIER_PART.test(code[end] ?? '')) end += 1
      const word = code.slice(index, end)
      if (language === 'tsx') {
        if (TS_KEYWORDS.has(word)) {
          matches.push({ kind: 'keyword', start: index, end })
        } else if (isTagContext(code, index)) {
          matches.push({ kind: 'tag', start: index, end })
        }
      } else if (language === 'css') {
        let probe = end
        while (probe < code.length && /\s/.test(code[probe] ?? '')) probe += 1
        if (code[probe] === ':') matches.push({ kind: 'tag', start: index, end })
      }
      index = end
      continue
    }
    if (DIGIT.test(char)) {
      let end = index + 1
      while (end < code.length && /[0-9._]/.test(code[end] ?? '')) end += 1
      matches.push({ kind: 'number', start: index, end })
      index = end
      continue
    }
    index += 1
  }
  return matches
}

export function renderCode(code: string, language: CodeLanguage): ReactNode {
  if (language !== 'tsx' && language !== 'css' && language !== 'html' && language !== 'bash') {
    return code
  }
  const matches = scanMatches(code, language)
  if (matches.length === 0) return code
  const nodes: ReactNode[] = []
  let cursor = 0
  matches.forEach((match, key) => {
    if (match.start > cursor) nodes.push(code.slice(cursor, match.start))
    nodes.push(
      <span key={key} className={`x-code-token x-code-token--${match.kind}`}>
        {code.slice(match.start, match.end)}
      </span>,
    )
    cursor = match.end
  })
  if (cursor < code.length) nodes.push(code.slice(cursor))
  return nodes
}

export interface CopyFeedbackMessages {
  copiedLabel: string
  failedMessage: string
}

export function useCopyFeedback(
  code: string,
  messages: CopyFeedbackMessages,
  onFailure?: () => void,
) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const copy = useCallback(async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    try {
      if (
        typeof navigator === 'undefined' ||
        navigator.clipboard === undefined ||
        typeof navigator.clipboard.writeText !== 'function'
      ) {
        throw new Error('Clipboard API unavailable')
      }
      await navigator.clipboard.writeText(code)
      setStatus('copied')
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null
        setStatus('idle')
      }, 1600)
    } catch {
      setStatus('error')
      onFailure?.()
    }
  }, [code, onFailure])

  return {
    status,
    copied: status === 'copied',
    errorMessage: status === 'error' ? messages.failedMessage : '',
    copy,
  }
}

export function selectCodeContents(pre: HTMLElement | null, code: HTMLElement | null): void {
  if (pre !== null) pre.focus({ preventScroll: true })
  if (code === null || typeof window === 'undefined') return
  const selection = window.getSelection()
  if (selection === null) return
  const range = document.createRange()
  range.selectNodeContents(code)
  selection.removeAllRanges()
  selection.addRange(range)
}

export function handleCodeKeyDown(event: KeyboardEvent<HTMLPreElement>): void {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (
    event.key !== 'Home' &&
    event.key !== 'End' &&
    event.key !== 'ArrowLeft' &&
    event.key !== 'ArrowRight'
  ) {
    return
  }
  const element = event.currentTarget
  if (element.scrollWidth <= element.clientWidth + 1) return
  event.preventDefault()
  const max = element.scrollWidth - element.clientWidth
  if (event.key === 'Home') {
    element.scrollLeft = 0
  } else if (event.key === 'End') {
    element.scrollLeft = max
  } else if (event.key === 'ArrowRight') {
    element.scrollLeft = Math.min(max, element.scrollLeft + 40)
  } else {
    element.scrollLeft = Math.max(0, element.scrollLeft - 40)
  }
}

export interface CodeSurfaceProps {
  code: string
  language: CodeLanguage
  label: string
  preTestId: string
  showLineNumbers: boolean
  focusable?: boolean | undefined
  preRef?: RefObject<HTMLPreElement | null> | undefined
  codeRef?: RefObject<HTMLElement | null> | undefined
  regionLabel?: string | undefined
}

export function CodeSurface({
  code,
  language,
  label,
  preTestId,
  showLineNumbers,
  focusable,
  preRef,
  codeRef,
  regionLabel,
}: CodeSurfaceProps) {
  const lineCount = Math.max(1, code.replace(/\n$/, '').split('\n').length)
  const gutter = Array.from({ length: lineCount }, (_, index) => String(index + 1)).join('\n')
  return (
    <pre
      ref={preRef}
      className="docs-code-pre x-code-pre"
      tabIndex={focusable === false ? -1 : 0}
      role="region"
      aria-label={regionLabel ?? label}
      data-testid={preTestId}
      data-x-language={language}
      onKeyDown={handleCodeKeyDown}
    >
      {showLineNumbers ? (
        <span className="x-code-gutter" aria-hidden="true" data-testid={`${preTestId}-gutter`}>
          {gutter}
        </span>
      ) : null}
      <code ref={codeRef} className="x-code-code">
        {renderCode(code, language)}
      </code>
    </pre>
  )
}
