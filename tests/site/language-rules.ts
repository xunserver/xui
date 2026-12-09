export const CJK =
  /[　-〿㐀-䶿一-鿿豈-﫿＀-￯\u{20000}-\u{2fa1f}]/u
export const HAN = /[㐀-䶿一-鿿豈-﫿]/u
export const CJK_PUNCTUATION = /[、。〈-】〔-〟！-＠［-｀｛-･]/u
export const ASCII_SENTENCE_PUNCTUATION =
  /[㐀-䶿一-鿿豈-﫿][.,;:!?]|[.,;:!?][㐀-䶿一-鿿豈-﫿]/u

const LATIN_WORD = /[A-Za-z][A-Za-z0-9]*(?:[-'’][A-Za-z0-9]+)*/g
const BOUNDARY = '\u0000'

export function normalize(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

export function markdownProseBlocks(markdown: string): string[] {
  const body = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
  const withoutFences = body.replace(/```[\s\S]*?```/g, '')
  const blocks: string[] = []
  let current: string[] = []
  const flush = () => {
    const text = normalize(current.join(' '))
    if (text) blocks.push(text)
    current = []
  }
  for (const line of withoutFences.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (
      trimmed === '' ||
      /^#{1,6}\s/.test(trimmed) ||
      /^\|/.test(trimmed) ||
      /^[-*+]\s/.test(trimmed) ||
      /^\d+\.\s/.test(trimmed) ||
      /^>/.test(trimmed) ||
      /^<!--/.test(trimmed)
    ) {
      flush()
      continue
    }
    current.push(trimmed)
  }
  flush()
  return blocks
}

function stripCode(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/<[^>]+>/g, ' ')
}

function stripExemptions(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\bimport\b[\s\S]*?(?:from\s+['"][^'"]+['"]|['"][^'"]+['"])/g, ' ')
    .replace(/\b(?:e\.g|i\.e|etc|vs|approx)\./gi, ' ')
    .replace(/\b[A-Za-z]+[-.]\d+(?:[.\-][A-Za-z0-9]+)*\b/g, ' ')
    .replace(/\b[vV]?\d+(?:[.,]\d+)+\b/g, ' ')
    .replace(/\b\d{1,3}(?:,\d{3})+\b/g, ' ')
    .replace(/\b[A-Za-z0-9_./-]+\.(?:tsx?|jsx?|mjs|cjs|json|css|md|txt|woff2|html)\b/g, ' ')
    .replace(/\b[A-Za-z0-9-]+\.(?:com|org|net|dev|io|cn|sh)\b/g, ' ')
    .replace(/[@#][\w./-]+/g, ' ')
}

function isIdentifier(token: string): boolean {
  return /[a-z][A-Z]/.test(token) || /[._/-]/.test(token) || /\d/.test(token)
}

function exemptIdentifiers(text: string, componentNames: ReadonlySet<string>): string {
  return text.replace(LATIN_WORD, (token) =>
    componentNames.has(token) || isIdentifier(token) ? BOUNDARY : token,
  )
}

function latinWordRuns(text: string): string[] {
  const words = [...text.matchAll(LATIN_WORD)]
  const runs: string[] = []
  let run: RegExpMatchArray[] = []
  const flush = () => {
    if (run.length >= 4) {
      const first = run[0]!
      const last = run[run.length - 1]!
      const end = (last.index ?? 0) + last[0].length
      runs.push(normalize(text.slice(first.index ?? 0, end).split(BOUNDARY).join(' ')))
    }
    run = []
  }
  for (const word of words) {
    if (run.length === 0) {
      run.push(word)
      continue
    }
    const previous = run[run.length - 1]!
    const gap = text.slice((previous.index ?? 0) + previous[0].length, word.index ?? 0)
    if (/^[\s,.;:!?()'"’]*$/.test(gap)) {
      run.push(word)
    } else {
      flush()
      run.push(word)
    }
  }
  flush()
  return runs.filter((value) => value.length > 0)
}

export function englishProseSegments(
  block: string,
  componentNames: ReadonlySet<string>,
): string[] {
  const stripped = stripCode(block)
  const cleaned = exemptIdentifiers(stripExemptions(stripped), componentNames)
  if (!HAN.test(stripped)) {
    const words = cleaned.match(LATIN_WORD) ?? []
    return words.length >= 4 ? [normalize(stripped)] : []
  }
  return latinWordRuns(cleaned)
}

export function undeclaredEnglishBlocks(
  markdown: string,
  declared: readonly string[],
  componentNames: ReadonlySet<string>,
): string[] {
  const declaredSet = new Set(declared.map(normalize))
  return markdownProseBlocks(markdown).filter(
    (block) =>
      englishProseSegments(block, componentNames).length > 0 &&
      !declaredSet.has(normalize(block)),
  )
}

export function staleEnglishDeclarations(
  markdown: string,
  declared: readonly string[],
  componentNames: ReadonlySet<string>,
): string[] {
  const flagged = new Set(
    markdownProseBlocks(markdown)
      .filter((block) => englishProseSegments(block, componentNames).length > 0)
      .map(normalize),
  )
  return declared.map(normalize).filter((entry) => !flagged.has(entry))
}

export function punctuationProblems(block: string): string[] {
  const cleaned = stripExemptions(stripCode(block))
  const problems: string[] = []
  for (const match of cleaned.matchAll(new RegExp(ASCII_SENTENCE_PUNCTUATION, 'gu'))) {
    const index = match.index ?? 0
    problems.push(
      cleaned.slice(Math.max(0, index - 30), index + match[0].length + 30),
    )
  }
  return problems
}
