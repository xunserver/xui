# Phase-controlled 250ms DOM update control — independent-phase-control-20hz-batch-1

Extra control only; official paired numbers are unchanged.

## Balanced-phase pooled metrics
| Metric | Baseline p50 | After p50 | Δ% | Baseline p95 | After p95 | Δ% | Baseline mean | After mean | Δ mean |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| officialProxyMs | 15.8 | 15.8 | 0 | 16.1 | 16 | -0.6211 | 15.8188 | 15.7502 | -0.0686 (-0.4335%) |
| inFrameWorkMs | 1 | 1.1 | 10 | 1.3 | 1.4 | 7.6923 | 1.0192 | 1.1196 | 0.1004 (9.8518%) |
| schedulerWaitMs | 10.4 | 10.2 | -1.9231 | 16.5 | 16.5 | 0 | 9.5955 | 9.5914 | -0.0041 (-0.0425%) |
| mutationFromCallMs | 11.3 | 11.3 | 0 | 17.6 | 17.6 | 0 | 10.6147 | 10.711 | 0.0963 (0.9075%) |
| nextRafFromCallMs | 27.2 | 27.1 | -0.3676 | 33.38 | 33.4 | 0.0599 | 26.4335 | 26.4612 | 0.0278 (0.105%) |
| storeDurationMs | 0.1 | 0.1 | 0 | 0.2 | 0.2 | 0 | 0.1127 | 0.0992 | -0.0135 (-11.9565%) |
| storePublishMs | 0.1 | 0.1 | 0 | 0.2 | 0.2 | 0 | 0.1212 | 0.1041 | -0.0171 (-14.1414%) |
| domReadMinusMutationMs | 0 | 0 | 0 | 0.1 | 0.1 | 0 | 0.022 | 0.0253 | 0.0033 (14.8148%) |
| domReadMinusCallMs | 11.3 | 11.3 | 0 | 17.6 | 17.6 | 0 | 10.6367 | 10.7363 | 0.0996 (0.9363%) |
| fixturePublishToRafMs | 11.2 | 11.1 | -0.8929 | 17.5 | 17.5 | 0 | 10.5155 | 10.6322 | 0.1167 (1.1101%) |

## Per-round paired p50/p95
| Metric | Baseline median | After median | Median Δ% | Paired median Δ% | >10% pairs | Abs median Δ |
| --- | --- | --- | --- | --- | --- | --- |
| officialProxyMs_p50 | 15.9 | 15.8 | -0.6289 | -0.6289 | 0/5 | -0.1 |
| officialProxyMs_p95 | 16.06 | 16 | -0.3736 | -0.2484 | 0/5 | -0.04 |
| inFrameWorkMs_p50 | 1 | 1.1 | 10 | 10 | 2/5 | 0.1 |
| inFrameWorkMs_p95 | 1.3 | 1.3 | 0 | 0 | 1/5 | 0 |
| schedulerWaitMs_p50 | 10.4 | 10.2 | -1.9231 | -1.9231 | 0/5 | -0.2 |
| schedulerWaitMs_p95 | 16.5 | 16.5 | 0 | 0 | 0/5 | 0 |
| mutationFromCallMs_p50 | 11.3 | 11.3 | 0 | 0 | 0/5 | 0 |
| mutationFromCallMs_p95 | 17.56 | 17.6 | 0.2278 | 0.5695 | 0/5 | 0.1 |
| nextRafFromCallMs_p50 | 27.2 | 27.2 | 0 | -0.3663 | 0/5 | -0.1 |
| nextRafFromCallMs_p95 | 33.3 | 33.3 | 0 | 0.1203 | 0/5 | 0.04 |
| storeDurationMs_p50 | 0.1 | 0.1 | 0 | 0 | 0/5 | 0 |
| storeDurationMs_p95 | 0.2 | 0.2 | 0 | 0 | 0/5 | 0 |
| storePublishMs_p50 | 0.1 | 0.1 | 0 | 0 | 0/5 | 0 |
| storePublishMs_p95 | 0.2 | 0.2 | 0 | 0 | 0/5 | 0 |
| domReadMinusMutationMs_p50 | 0 | 0 | 0 | 0 | 0/5 | 0 |
| domReadMinusMutationMs_p95 | 0.1 | 0.1 | 0 | 0 | 0/5 | 0 |
| domReadMinusCallMs_p50 | 11.3 | 11.3 | 0 | 0 | 0/5 | 0 |
| domReadMinusCallMs_p95 | 17.56 | 17.6 | 0.2278 | 0.5727 | 0/5 | 0.1 |
| fixturePublishToRafMs_p50 | 11.2 | 11.1 | -0.8929 | -0.8929 | 0/5 | -0.1 |
| fixturePublishToRafMs_p95 | 17.36 | 17.46 | 0.576 | 0.576 | 0/5 | 0.1 |
| actualPhaseMs_p50 | 6.2 | 6.2 | 0 | 0 | 1/5 | 0 |
| actualPhaseMs_p95 | 14.16 | 14.16 | 0 | 0 | 0/5 | 0 |
| framesBetweenCallAndMutation_p50 | 0 | 0 | 0 | 0 | 0/5 | 0 |
| framesBetweenCallAndMutation_p95 | 0 | 0 | 0 | 0 | 0/5 | 0 |

## Phase spread
```json
{
  "baseline": {
    "officialProxyP50Range": [
      15.75,
      15.9
    ],
    "inFrameWorkP50Range": [
      0.9,
      1.1
    ],
    "schedulerWaitP50Range": [
      2.5,
      16.5
    ],
    "actualPhaseP50Range": [
      0.1,
      14.1
    ]
  },
  "after": {
    "officialProxyP50Range": [
      15.7,
      15.8
    ],
    "inFrameWorkP50Range": [
      1.1,
      1.2
    ],
    "schedulerWaitP50Range": [
      2.5,
      16.5
    ],
    "actualPhaseP50Range": [
      0.1,
      14.1
    ]
  }
}
```

## Runs
| Run | Pair | Variant | Order | Ticks/Mut | Load before/after | Proxy p50/p95 | InFrame p50/p95 | SchedWait p50/p95 | ActualPhase p50 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| independent-phase-control-20hz-batch-1-measured-pair-01-baseline | 1 | baseline | baseline-first | 56/49 | 0.96/0.81/0.93 → 0.97/0.81/0.93 | 15.9/16.1 | 1/1.3 | 10.4/16.46 | 6.2 |
| independent-phase-control-20hz-batch-1-measured-pair-01-after | 1 | after | baseline-first | 56/49 | 0.97/0.81/0.93 → 0.89/0.8/0.93 | 15.8/16 | 1.1/1.3 | 10.1/16.52 | 6.4 |
| independent-phase-control-20hz-batch-1-measured-pair-02-after | 2 | after | after-first | 56/49 | 0.89/0.8/0.93 → 0.82/0.79/0.92 | 15.8/16.06 | 1.1/1.3 | 10.4/16.5 | 6.2 |
| independent-phase-control-20hz-batch-1-measured-pair-02-baseline | 2 | baseline | after-first | 56/49 | 0.82/0.79/0.92 → 0.75/0.77/0.92 | 15.9/16.1 | 1/1.26 | 10.4/16.56 | 6.2 |
| independent-phase-control-20hz-batch-1-measured-pair-03-baseline | 3 | baseline | baseline-first | 56/49 | 0.75/0.77/0.92 → 0.69/0.76/0.91 | 15.9/16 | 1/1.26 | 10.5/16.46 | 6.2 |
| independent-phase-control-20hz-batch-1-measured-pair-03-after | 3 | after | baseline-first | 56/49 | 0.69/0.76/0.91 → 0.64/0.75/0.91 | 15.8/16 | 1.1/1.26 | 10.4/16.5 | 6.2 |
| independent-phase-control-20hz-batch-1-measured-pair-04-after | 4 | after | after-first | 56/49 | 0.64/0.75/0.91 → 0.58/0.73/0.9 | 15.7/16 | 1.1/1.46 | 10.2/16.56 | 7.2 |
| independent-phase-control-20hz-batch-1-measured-pair-04-baseline | 4 | baseline | after-first | 56/49 | 0.58/0.73/0.9 → 0.54/0.72/0.9 | 15.9/16 | 0.9/1.46 | 10.4/16.56 | 6.2 |
| independent-phase-control-20hz-batch-1-measured-pair-05-baseline | 5 | baseline | baseline-first | 56/49 | 0.54/0.72/0.9 → 0.66/0.74/0.9 | 15.8/16.06 | 1/1.3 | 10.3/16.5 | 6.2 |
| independent-phase-control-20hz-batch-1-measured-pair-05-after | 5 | after | baseline-first | 56/49 | 0.66/0.74/0.9 → 0.66/0.74/0.9 | 15.7/16 | 1.2/1.5 | 10/16.5 | 6.2 |