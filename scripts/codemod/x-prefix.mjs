#!/usr/bin/env node
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const args = process.argv.slice(2)
const scopes = new Set(
  args.filter((arg) => !arg.startsWith('--') && arg !== 'all').length > 0
    ? args.filter((arg) => !arg.startsWith('--') && arg !== 'all')
    : ['packages', 'tokens', 'classes', 'tailwind'],
)
const write = args.includes('--write')

const skippedDirectories = new Set([
  '.git',
  'node_modules',
  'dist',
  'artifacts',
  'site-dist',
  'test-results',
  'playwright-report',
  'coverage',
  '.next',
  '.turbo',
])

// Historical records keep the old identifiers; current docs and release notes do not.
const historicalPrefixes = [
  'docs/adr/',
  'docs/reviews/',
  'docs/superpowers/plans/',
  'packages/xui/CHANGELOG.md',
]

const textExtensions = new Set([
  '.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs',
  '.css', '.json', '.md', '.mdx', '.yml', '.yaml', '.html', '.txt', '.mjs',
])

const OLD = '@xui'
const NEW = '@xunserver/xui'
const packageRules = [
  [new RegExp(`${OLD}/react/styles\\.css`, 'g'), `${NEW}/styles.css`],
  [new RegExp(`${OLD}/react/`, 'g'), `${NEW}/`],
  [new RegExp(`${OLD}/react\\b`, 'g'), NEW],
  [new RegExp(`${OLD}/theme/`, 'g'), `${NEW}/theme/`],
  [new RegExp(`${OLD}/theme\\b`, 'g'), `${NEW}/theme.css`],
  [new RegExp(`${OLD}/tailwind/index\\.css`, 'g'), `${NEW}/tailwind.css`],
  [new RegExp(`${OLD}/tailwind\\b`, 'g'), `${NEW}/tailwind`],
  [new RegExp(`${OLD}/data-grid/styles\\.css`, 'g'), `${NEW}/data-grid/styles.css`],
  [new RegExp(`${OLD}/data-grid\\b`, 'g'), `${NEW}/data-grid`],
  [new RegExp(`${OLD}/docs-examples\\b`, 'g'), '@xunserver/xui-docs-examples'],
  [new RegExp(`${OLD}/docs\\b`, 'g'), '@xunserver/xui-docs'],
  [new RegExp(`${OLD}/fixture-`, 'g'), '@xunserver/xui-fixture-'],
  [new RegExp(`${OLD}/example-`, 'g'), '@xunserver/xui-example-'],
  [new RegExp(`${OLD}(?![A-Za-z0-9_/.-])`, 'g'), NEW],
]

const scopeRules = {
  tokens: [
    [/--xui-/g, '--x-'],
    [/@layer xui\./g, '@layer x.'],
    [/\bxui\.(tokens|base|components)\b/g, 'x.$1'],
    [/@keyframes xui-([a-z0-9-]+)/g, '@keyframes x-$1'],
    [/(animation:\s*)xui-([a-z0-9-]+)/g, '$1x-$2'],
  ],
  classes: [
    [/\.xui-/g, '.x-'],
    [/data-xui-/g, 'data-x-'],
    [/__xui/g, '__x'],
    [/\bXUI_([A-Z0-9_]+)/g, 'X_$1'],
    [/\bXui([A-Z][A-Za-z0-9]*)/g, 'X$1'],
    [/([a-z])Xui([A-Z])/g, '$1X$2'],
    [/\bxuiLayers\b/g, 'xLayers'],
    [/\bxuiTheme\b/g, 'xTheme'],
    [/\bxui([A-Z])/g, 'x$1'],
    [/(?<!-)xui-/g, 'x-'],
  ],
  tailwind: [
    [/(--color|--radius|--shadow|--font)-xui-/g, '$1-x-'],
    [
      /(bg|text|border|ring|fill|stroke|from|to|via|outline|divide|accent|caret|decoration|shadow|placeholder|space|gap)-xui-/g,
      '$1-x-',
    ],
  ],
}

function isHistorical(relative) {
  return (
    relative === 'scripts/codemod/x-prefix.mjs' ||
    historicalPrefixes.some((prefix) => relative === prefix || relative.startsWith(prefix))
  )
}

function walk(directory, files = []) {
  for (const entry of readdirSync(directory)) {
    if (skippedDirectories.has(entry)) continue
    const full = path.join(directory, entry)
    const relative = path.relative(root, full).split(path.sep).join('/')
    if (isHistorical(relative)) continue
    const stat = statSync(full)
    if (stat.isDirectory()) {
      walk(full, files)
    } else if (textExtensions.has(path.extname(entry)) && entry !== 'pnpm-lock.yaml') {
      files.push(relative)
    }
  }
  return files
}

function apply(text, rules) {
  let next = text
  for (const [pattern, replacement] of rules) next = next.replace(pattern, replacement)
  return next
}

// Package names, repository/site URLs, and private workspace names contain
// `xui-` but are not code identifiers.
const protectedPatterns = [
  /@xunserver\/xui-docs-examples/g,
  /@xunserver\/xui-(?:docs|fixture-[a-z0-9-]+|example-[a-z0-9-]+)/g,
  /@xunserver\/xui/g,
  /https:\/\/xunserver\.cn\/xui\//g,
  /xunserver\/xui/g,
  /\/xui\//g,
]

function maskProtected(text) {
  const values = []
  let masked = text
  for (const pattern of protectedPatterns) {
    masked = masked.replace(pattern, (match) => {
      values.push(match)
      return `\u0000P${values.length - 1}\u0000`
    })
  }
  return {
    masked,
    restore: (value) =>
      value.replace(/\u0000P(\d+)\u0000/g, (_, index) => values[Number(index)] ?? ''),
  }
}

const report = []
for (const relative of walk(root)) {
  const full = path.join(root, relative)
  const original = readFileSync(full, 'utf8')
  let next = original

  if (scopes.has('packages')) next = apply(next, packageRules)
  if (scopes.has('tokens') || scopes.has('classes') || scopes.has('tailwind')) {
    const { masked, restore } = maskProtected(next)
    next = masked
    if (scopes.has('tokens')) next = apply(next, scopeRules.tokens)
    if (scopes.has('classes')) next = apply(next, scopeRules.classes)
    if (scopes.has('tailwind')) next = apply(next, scopeRules.tailwind)
    next = restore(next)
  }

  if (next !== original) {
    report.push(relative)
    if (write) writeFileSync(full, next)
  }
}

for (const relative of report) console.log(relative)
console.log(`\n${report.length} file(s) ${write ? 'updated' : 'would change'}; scopes: ${[...scopes].join(', ')}`)
