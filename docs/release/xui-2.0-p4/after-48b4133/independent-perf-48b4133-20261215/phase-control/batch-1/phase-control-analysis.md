# Phase-controlled 250ms DOM update control — independent-phase-control-batch-1

Extra control only; official paired numbers are unchanged.

## Balanced-phase pooled metrics
| Metric | Baseline p50 | After p50 | Δ% | Baseline p95 | After p95 | Δ% | Baseline mean | After mean | Δ mean |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| officialProxyMs | 15.8 | 15.8 | 0 | 16.1 | 16 | -0.6211 | 15.8171 | 15.7592 | -0.058 (-0.3664%) |
| inFrameWorkMs | 1 | 1.1 | 10 | 1.2 | 1.3 | 8.3333 | 0.9878 | 1.0931 | 0.1053 (10.6612%) |
| schedulerWaitMs | 10.4 | 10.3 | -0.9615 | 16.6 | 16.5 | -0.6024 | 9.6498 | 9.5976 | -0.0522 (-0.5414%) |
| mutationFromCallMs | 11.3 | 11.4 | 0.885 | 17.68 | 17.7 | 0.1131 | 10.6376 | 10.6906 | 0.0531 (0.4988%) |
| nextRafFromCallMs | 27.2 | 27.1 | -0.3676 | 33.4 | 33.4 | 0 | 26.4547 | 26.4498 | -0.0049 (-0.0185%) |
| storeDurationMs | 0.1 | 0.1 | 0 | 0.2 | 0.2 | 0 | 0.1016 | 0.1069 | 0.0053 (5.2209%) |
| storePublishMs | 0.1 | 0.1 | 0 | 0.2 | 0.2 | 0 | 0.1065 | 0.1147 | 0.0082 (7.6628%) |
| domReadMinusMutationMs | 0 | 0 | 0 | 0.1 | 0.1 | 0 | 0.0229 | 0.0212 | -0.0016 (-7.1429%) |
| domReadMinusCallMs | 11.3 | 11.4 | 0.885 | 17.7 | 17.7 | 0 | 10.6604 | 10.7118 | 0.0514 (0.4824%) |
| fixturePublishToRafMs | 11.2 | 11.2 | 0 | 17.6 | 17.6 | 0 | 10.5539 | 10.5971 | 0.0433 (0.4099%) |

## Per-round paired p50/p95
| Metric | Baseline median | After median | Median Δ% | Paired median Δ% | >10% pairs | Abs median Δ |
| --- | --- | --- | --- | --- | --- | --- |
| officialProxyMs_p50 | 15.8 | 15.8 | 0 | -0.6289 | 0/5 | -0.1 |
| officialProxyMs_p95 | 16.06 | 16 | -0.3736 | -0.3736 | 0/5 | -0.06 |
| inFrameWorkMs_p50 | 1 | 1.1 | 10 | 10 | 1/5 | 0.1 |
| inFrameWorkMs_p95 | 1.2 | 1.3 | 8.3333 | 8.3333 | 1/5 | 0.1 |
| schedulerWaitMs_p50 | 10.5 | 10.3 | -1.9048 | -0.9804 | 0/5 | -0.1 |
| schedulerWaitMs_p95 | 16.66 | 16.5 | -0.9604 | -0.3623 | 0/5 | -0.06 |
| mutationFromCallMs_p50 | 11.3 | 11.4 | 0.885 | 0 | 0/5 | 0 |
| mutationFromCallMs_p95 | 17.6 | 17.66 | 0.3409 | 0.5695 | 0/5 | 0.1 |
| nextRafFromCallMs_p50 | 27.2 | 27.2 | 0 | 0 | 0/5 | 0 |
| nextRafFromCallMs_p95 | 33.4 | 33.4 | 0 | 0 | 0/5 | 0 |
| storeDurationMs_p50 | 0.1 | 0.1 | 0 | 0 | 0/5 | 0 |
| storeDurationMs_p95 | 0.2 | 0.2 | 0 | 0 | 0/5 | 0 |
| storePublishMs_p50 | 0.1 | 0.1 | 0 | 0 | 0/5 | 0 |
| storePublishMs_p95 | 0.2 | 0.2 | 0 | 0 | 0/5 | 0 |
| domReadMinusMutationMs_p50 | 0 | 0 | 0 | 0 | 0/5 | 0 |
| domReadMinusMutationMs_p95 | 0.1 | 0.1 | 0 | 0 | 0/5 | 0 |
| domReadMinusCallMs_p50 | 11.4 | 11.4 | 0 | 0 | 0/5 | 0 |
| domReadMinusCallMs_p95 | 17.66 | 17.66 | 0 | 0.5695 | 0/5 | 0.1 |
| fixturePublishToRafMs_p50 | 11.3 | 11.2 | -0.885 | -0.885 | 0/5 | -0.1 |
| fixturePublishToRafMs_p95 | 17.52 | 17.56 | 0.2283 | 0.2283 | 0/5 | 0.04 |
| actualPhaseMs_p50 | 6.2 | 6.2 | 0 | 0 | 0/5 | 0 |
| actualPhaseMs_p95 | 14.2 | 14.16 | -0.2817 | 0 | 0/5 | 0 |
| framesBetweenCallAndMutation_p50 | 0 | 0 | 0 | 0 | 0/5 | 0 |
| framesBetweenCallAndMutation_p95 | 0 | 0 | 0 | 0 | 0/5 | 0 |

## Phase spread
```json
{
  "baseline": {
    "officialProxyP50Range": [
      15.7,
      15.9
    ],
    "inFrameWorkP50Range": [
      0.9,
      1
    ],
    "schedulerWaitP50Range": [
      2.5,
      16.6
    ],
    "actualPhaseP50Range": [
      0.1,
      14.2
    ]
  },
  "after": {
    "officialProxyP50Range": [
      15.7,
      15.8
    ],
    "inFrameWorkP50Range": [
      1,
      1.15
    ],
    "schedulerWaitP50Range": [
      2.5,
      16.5
    ],
    "actualPhaseP50Range": [
      0.2,
      14.15
    ]
  }
}
```

## Runs
| Run | Pair | Variant | Order | Ticks/Mut | Load before/after | Proxy p50/p95 | InFrame p50/p95 | SchedWait p50/p95 | ActualPhase p50 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| independent-phase-control-batch-1-measured-pair-01-baseline | 1 | baseline | baseline-first | 56/49 | 1.64/1.03/1.12 → 1.71/1.07/1.13 | 15.9/16 | 1/1.2 | 10.5/16.6 | 6.2 |
| independent-phase-control-batch-1-measured-pair-01-after | 1 | after | baseline-first | 56/49 | 1.71/1.07/1.13 → 1.4/1.04/1.12 | 15.8/16.1 | 1.1/1.4 | 10.4/16.56 | 6.2 |
| independent-phase-control-batch-1-measured-pair-02-after | 2 | after | after-first | 56/49 | 1.4/1.04/1.12 → 1.72/1.14/1.15 | 15.8/16 | 1.1/1.36 | 10.1/16.5 | 6.2 |
| independent-phase-control-batch-1-measured-pair-02-baseline | 2 | baseline | after-first | 56/49 | 1.72/1.14/1.15 → 1.34/1.09/1.13 | 15.8/16.06 | 1/1.42 | 10.2/16.56 | 6.4 |
| independent-phase-control-batch-1-measured-pair-03-baseline | 3 | baseline | baseline-first | 56/49 | 1.34/1.09/1.13 → 1.14/1.06/1.12 | 15.9/16.1 | 1/1.2 | 10.4/16.66 | 6.2 |
| independent-phase-control-batch-1-measured-pair-03-after | 3 | after | baseline-first | 56/49 | 1.14/1.06/1.12 → 1.11/1.06/1.12 | 15.7/15.96 | 1.1/1.3 | 10.3/16.4 | 6.3 |
| independent-phase-control-batch-1-measured-pair-04-after | 4 | after | after-first | 56/49 | 1.11/1.06/1.12 → 0.79/0.99/1.1 | 15.8/16 | 1.1/1.3 | 10.3/16.36 | 6.2 |
| independent-phase-control-batch-1-measured-pair-04-baseline | 4 | baseline | after-first | 56/49 | 0.79/0.99/1.1 → 0.62/0.94/1.08 | 15.8/16.06 | 1/1.2 | 10.5/16.7 | 6.2 |
| independent-phase-control-batch-1-measured-pair-05-baseline | 5 | baseline | baseline-first | 56/49 | 0.62/0.94/1.08 → 0.58/0.91/1.07 | 15.8/15.96 | 0.9/1.22 | 10.5/16.66 | 6.2 |
| independent-phase-control-batch-1-measured-pair-05-after | 5 | after | baseline-first | 56/49 | 0.58/0.91/1.07 → 0.52/0.88/1.05 | 15.7/15.8 | 1.1/1.2 | 10.2/16.7 | 6.2 |