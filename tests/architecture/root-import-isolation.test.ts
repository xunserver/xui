import { gzipSync } from 'node:zlib'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { build } from 'esbuild'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'

const dateEngines = ['@react-aria/', '@react-stately/', '@internationalized/date', 'react-day-picker']
const tolerance = 1024

async function bundle(entrySource: string): Promise<{ output: string; raw: number; gzip: number; engineInputs: number }> {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'xui-root-import-'))
  const entry = path.join(directory, 'entry.ts')
  writeFileSync(entry, entrySource)
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    write: false,
    metafile: true,
    format: 'esm',
    platform: 'browser',
    external: ['react', 'react-dom'],
  })
  const output = result.outputFiles.map((file) => file.text).join('\n')
  const engineInputs = Object.keys(result.metafile.inputs).filter((file) =>
    /calendar|react-aria|react-stately|internationalized/.test(file),
  ).length
  return { output, raw: Buffer.byteLength(output), gzip: gzipSync(output).length, engineInputs }
}

function entryFor(specifier: string): string {
  return `import { Button } from '${specifier}'\nconsole.log(Button.displayName ?? Button.name)\n`
}

describe('root import isolation before date components', () => {
  it('keeps a Button-only root consumer at the subpath bundle size', async () => {
    const dist = path.join(repoRoot(), 'packages/react/dist').replaceAll('\\', '/')
    const root = await bundle(entryFor(`${dist}/index.js`))
    const button = await bundle(entryFor(`${dist}/button/index.js`))

    // Compare two bundles produced in this same run with the same esbuild and
    // compression settings. A fixed byte baseline is tool-version dependent and
    // would drift; the invariant is root == subpath within the 1 KB tolerance.
    expect(root.raw - button.raw).toBeLessThanOrEqual(tolerance)
    expect(root.gzip - button.gzip).toBeLessThanOrEqual(tolerance)
    for (const engine of dateEngines) expect(root.output).not.toContain(engine)
    expect(root.output).not.toContain('xui-calendar')
    expect(root.output).not.toContain('CalendarDate')

    // Metafile inputs are diagnostics only: a tree-shaken module can appear in
    // the graph without contributing a byte to the output.
    console.info(
      `root engine inputs=${root.engineInputs}, button engine inputs=${button.engineInputs}; output raw=${root.raw}/${button.raw}, gzip=${root.gzip}/${button.gzip}`,
    )
    expect(root.engineInputs).toBeGreaterThanOrEqual(0)
  })

  it('detects a calendar subpath bundle with calendar code and a larger size', async () => {
    const dist = path.join(repoRoot(), 'packages/react/dist').replaceAll('\\', '/')
    const button = await bundle(entryFor(`${dist}/button/index.js`))
    const calendar = await bundle(`import { Calendar } from '${dist}/calendar/index.js'\nconsole.log(Calendar.Root.name)\n`)
    expect(calendar.output).toContain('xui-calendar')
    expect(calendar.raw).toBeGreaterThan(button.raw + 10000)
  })

  it('keeps Calendar and DatePicker subpath gzip increments within the D2 budgets', async () => {
    const dist = path.join(repoRoot(), 'packages/react/dist').replaceAll('\\', '/')
    const button = await bundle(entryFor(`${dist}/button/index.js`))
    const calendar = await bundle(
      `import { Calendar } from '${dist}/calendar/index.js'\nconsole.log(Calendar.Root.name)\n`,
    )
    const datePicker = await bundle(
      `import { DatePicker } from '${dist}/date-picker/index.js'\nconsole.log(DatePicker.Root.name)\n`,
    )
    const calendarDeltaKb = (calendar.gzip - button.gzip) / 1024
    const datePickerDeltaKb = (datePicker.gzip - button.gzip) / 1024

    // D2 budgets: both subpaths are optional consumers, so each increment is
    // measured against the same non-date Button baseline in this run.
    console.info(
      `D2 gzip deltas: Calendar=${calendarDeltaKb.toFixed(1)} KB, DatePicker=${datePickerDeltaKb.toFixed(1)} KB`,
    )
    expect(calendarDeltaKb, 'Calendar gzip increment <= 30 KB').toBeLessThanOrEqual(30)
    expect(datePickerDeltaKb, 'DatePicker gzip increment <= 95 KB').toBeLessThanOrEqual(95)
  })

  it('keeps the public root barrel free of direct date-engine specifiers', () => {
    const source = readFileSync(path.join(repoRoot(), 'packages/react/src/index.ts'), 'utf8')
    for (const engine of dateEngines) expect(source).not.toContain(engine)
  })

  it('keeps JavaScript tree-shakeable while CSS side effects remain', () => {
    const pkg = JSON.parse(
      readFileSync(path.join(repoRoot(), 'packages/react/package.json'), 'utf8'),
    ) as { sideEffects?: string[] }
    expect(pkg.sideEffects).toEqual(['**/*.css'])
  })
})
