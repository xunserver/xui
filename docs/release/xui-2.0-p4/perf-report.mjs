#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const root = scriptDirectory
const before = path.join(root, 'before-5d2ce99')
const after = path.join(root, 'after-e93b08a')
const recheck = path.join(after, 'browser-metrics', 'recheck')

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const beforePerf = readJson(path.join(before, 'browser-metrics', 'browser-perf-summary.json'))
const afterPerf = readJson(path.join(after, 'browser-metrics', 'browser-perf-summary.json'))
const recheckPerf = existsSync(path.join(recheck, 'browser-perf-summary.json'))
  ? readJson(path.join(recheck, 'browser-perf-summary.json'))
  : null
const beforeBench = readJson(path.join(before, 'bench', 'bench-summary.json'))
const afterBench = readJson(path.join(after, 'bench', 'bench-summary.json'))
const stressProbe = readJson(path.join(after, 'perf-probe', 'perf-probe.json'))

function metricRow(name, metric, classification = 'timing') {
  const b = beforePerf.aggregate[metric] ?? null
  const a = afterPerf.aggregate[metric] ?? null
  const r = recheckPerf?.aggregate?.[metric] ?? null
  const deltaPct =
    b && a && b.median !== null && b.median !== 0 ? ((a.median - b.median) / b.median) * 100 : null
  return {
    name,
    metric,
    classification,
    before: b,
    after: a,
    recheck: r,
    deltaPct: deltaPct === null ? null : Number(deltaPct.toFixed(1)),
    exceedsTenPercent: deltaPct !== null && Math.abs(deltaPct) > 10,
  }
}

const browserMetrics = [
  metricRow('Mount to first visible data', 'mountToVisibleMs'),
  metricRow('Navigation to first visible data', 'navToVisibleMs'),
  metricRow('Scroll frame interval p50', 'scrollFrameP50Ms'),
  metricRow('Scroll frame interval p95', 'scrollFrameP95Ms'),
  metricRow('Dropped frame estimate (210 frames)', 'droppedFrames', 'structure'),
  metricRow('Max mounted rows', 'maxMountedRows', 'structure'),
  metricRow('Drag pointermove to next rAF p50', 'dragMoveToNextRafP50Ms'),
  metricRow('Drag pointermove to next rAF p95', 'dragMoveToNextRafP95Ms'),
  metricRow('Drag header mutation to next rAF p95', 'dragMutationToNextRafP95Ms'),
  metricRow('250ms publish to rAF p50', 'rt250PublishToRafP50Ms'),
  metricRow('250ms publish to rAF p95', 'rt250PublishToRafP95Ms'),
  metricRow('250ms DOM mutation to next rAF p50', 'rt250DomMutationDelayP50Ms'),
  metricRow('250ms DOM mutation to next rAF p95', 'rt250DomMutationDelayP95Ms'),
  metricRow('250ms tick count (30s)', 'rt250TickCount', 'structure'),
  metricRow('250ms subscription peak', 'rt250SubscriptionPeak', 'structure'),
  metricRow('20Hz publish to rAF p50', 'rt20PublishToRafP50Ms', 'phase-sensitive'),
  metricRow('20Hz publish to rAF p95', 'rt20PublishToRafP95Ms', 'phase-sensitive'),
  metricRow('20Hz DOM mutation to next rAF p50', 'rt20DomMutationDelayP50Ms'),
  metricRow('20Hz DOM mutation to next rAF p95', 'rt20DomMutationDelayP95Ms'),
  metricRow('20Hz tick count (30s)', 'rt20TickCount', 'structure'),
  metricRow('20Hz subscription peak', 'rt20SubscriptionPeak', 'structure'),
  metricRow('20Hz long tasks', 'rt20LongTasks', 'structure'),
  metricRow('Tab unmount max subscriptions', 'tabUnmountMaxSubscriptions', 'structure'),
  metricRow('Tab remount subscription min', 'tabRemountSubscriptionMin', 'structure'),
]

const benchTiming = {}
for (const key of Object.keys(beforeBench.timing)) {
  const bRaw = beforeBench.timing[key]
  const aRaw = afterBench.timing[key]
  const bNorm = beforeBench.normalized[key]
  const aNorm = afterBench.normalized[key]
  benchTiming[key] = {
    raw: {
      beforeMedian: bRaw.median,
      afterMedian: aRaw.median,
      deltaPct: Number((((aRaw.median - bRaw.median) / bRaw.median) * 100).toFixed(1)),
    },
    normalized: {
      beforeMedian: bNorm.median,
      afterMedian: aNorm.median,
      deltaPct: Number((((aNorm.median - bNorm.median) / bNorm.median) * 100).toFixed(1)),
    },
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  issue: 81,
  versions: {
    baselineCodeSha: '5d2ce999990d53d77396937b6df602fb64682de9',
    priorIntegrationCodeSha: 'c4dec182e1647a5d858bcbc2e74e12fbb944d3aa',
    integrationCodeSha: '937c3aba04737299fa351af23e503afb8c6743b0',
    testedSnapshotSha: 'e93b08a91514e6549f72119d78fe10cef3cd235d',
    snapshot: 'after-e93b08a',
    browserPerfMeasuredAtSha: 'c4dec182e1647a5d858bcbc2e74e12fbb944d3aa',
    browserPerfValidity: 'adfb9d0/e93b08a only change docs examples/showcase/tests and the company fixture probe; public @xunserver/xui dist and external fixture artifacts are byte-identical (verified after rebuild: main.js sha256 cb134a3c..., main.css sha256 bd5f160f...). Node benchmark and stress/contrast/UI captures were re-run at e93b08a.',
  },
  environment: {
    machine: beforePerf.environment,
    after: afterPerf.environment,
    recheck: recheckPerf?.environment ?? null,
    note: 'The baseline scripts were run unchanged from the baseline evidence directory against the integrated public package and fixture source rebuilt at the integration SHA. Other worktrees were active on the shared host; loadavg is recorded in each round JSON in /var/tmp outside the committed snapshots.',
  },
  sameConditionExternalFixture: {
    fixture:
      '100000 × 12, rowHeight 28, viewport 1440×900, grid height 640, overscan 8, seed 81, stream 424242, 2 realtime columns, public @xunserver/xui dist',
    rounds: '2 warmup + 5 measured rounds per run',
    metrics: browserMetrics,
    notes: [
      'Scroll frame p50/p95 are unchanged at 16.7/16.8 ms; max mounted rows stay 40.',
      'Dropped frame estimate rose from 1 to median 4 per 210-frame trajectory while p50/p95 stayed identical; geometry and range integrity remained 0 mismatches and 0 blank frames.',
      '20Hz publish-to-rAF is a timer-phase/quantized metric already documented as phase-sensitive in the baseline README; the 20Hz DOM mutation-to-next-rAF p50/p95 stayed 14.8/16.2 → 14.7/16.2 ms, ticks stayed 600, and subscriptions 78 → 80 (both within visible row/overscan range). The recheck run is included.',
    ],
  },
  nodeBenchmark: {
    command: 'pnpm bench:data-grid && pnpm bench:data-grid:check (frozen scenario.json / baseline.json unchanged)',
    before: {
      sourceSha: beforeBench.sourceSha ?? '5d2ce999990d53d77396937b6df602fb64682de9',
      checkExit: beforeBench.commandExit,
      checkExit2: beforeBench.checkExit,
    },
    after: {
      checkExit: afterBench.commandExit,
      checkExit2: afterBench.checkExit,
      checkOutput: 'DataGrid benchmark check passed (tolerance 50%)',
    },
    timing: benchTiming,
    structural: afterBench.structural,
    structuralMatchesBaseline: Object.keys(beforeBench.structural).every(
      (key) => beforeBench.structural[key].value === afterBench.structural[key].value,
    ),
    note: 'All normalized resource metrics are within the 50% check threshold; largest normalized median change is sortMs +6.6% (sortedInteractionMs -1.9%, columnModelMs +2.4%, virtualizerMs +0.9%, framePublishMs +3.8%), all under the 10% risk threshold.',
  },
  stressShowcaseSceneB: {
    sourceSha: stressProbe.sourceSha,
    fixture: stressProbe.fixture,
    rounds: '2 warmup + 5 measured rounds',
    aggregate: stressProbe.aggregate,
    environment: stressProbe.environment,
    sampleStatus: stressProbe.measured.map((round) => round.status),
    interpretation: [
      'Scene B is a different fixture from the external baseline fixture: it lives in the docs design-system shell (lazy-mounted on the #grid-stress entry, so scene A is not mounted for a direct click/scroll), pins an interactive action column, and keeps a 250ms simulation active during scroll.',
      'The external fixture before/after scroll p50/p95 are unchanged at 16.7/16.8 ms, so there is no same-condition regression.',
      'Scene B multi-round scroll p50 is 16.7 ms and p95 is 33.4 ms (all five measured rounds p95 33.4 ms; dropped-frame estimate median 62/210); horizontal scroll stays 16.7–16.8 ms while vertical scroll is ~33.3 ms in the docs shell/scene B DOM. A trace comparison shows higher Layout/Paint/Layerize/FunctionCall time in the docs page context, with 0 mounted-row/length mismatches, 40 rows/480 cells max, 62 subscriptions, 0 long tasks and 0 page errors. The 33.4 ms p95 matches D1’s single-sample measurement and is stable across 5 rounds; it is recorded as a scene-context characteristic, not hidden or compared against the simpler fixture as a regression.',
    ],
  },
}
writeFileSync(path.join(root, 'perf-report.json'), JSON.stringify(report, null, 2))
console.log(
  JSON.stringify(
    {
      benchNormalized: Object.fromEntries(
        Object.entries(benchTiming).map(([key, value]) => [key, value.normalized.deltaPct]),
      ),
      scrollP95: browserMetrics.find((row) => row.metric === 'scrollFrameP95Ms')?.deltaPct,
      recheckPresent: recheckPerf !== null,
    },
    null,
    2,
  ),
)
