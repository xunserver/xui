# Independent official paired analysis — independent-official-batch-1

Batch: `/var/tmp/xui-p4-independent-perf-48b4133-20261215/official-paired/batch-1` · pairs 5 · warmups 2 · disturbed runs: independent-official-batch-1-measured-pair-02-after

| Metric | Baseline median | After median | Median Δ% | Paired median Δ% | >10% pairs | Abs median Δ |
| --- | --- | --- | --- | --- | --- | --- |
| mountToVisibleMs | 11.2 | 12 | 7.1429 | 6.6038 | 1/5 | 0.7 |
| scrollFrameP50Ms | 16.7 | 16.7 | 0 | 0 | 0/5 | 0 |
| scrollFrameP95Ms | 16.7 | 16.7 | 0 | 0 | 0/5 | 0 |
| scrollFrameMaxMs | 33.3 | 33.3 | 0 | 0 | 0/5 | 0 |
| droppedFramesEstimate | 1 | 1 | 0 | 0 | 0/5 | 0 |
| rt20Ticks | 600 | 600 | 0 | 0 | 0/5 | 0 |
| rt20PublishP50Ms | 6.75 | 1.7 | -74.8148 | -80.7407 | 1/5 | -5.45 |
| rt20PublishP95Ms | 12 | 14.2 | 18.3333 | 47.5 | 3/5 | 5.7 |
| rt20DomMutationP50Ms | 14.6 | 15.2 | 4.1096 | 4.1096 | 1/5 | 0.6 |
| rt20DomMutationP95Ms | 16.2 | 16.1 | -0.6173 | -0.6173 | 0/5 | -0.1 |
| rt20MountedRows | 39 | 40 | 2.5641 | 2.5641 | 0/5 | 1 |
| rt20SubscriptionPeak | 78 | 80 | 2.5641 | 2.5641 | 0/5 | 2 |
| rt250Ticks | 120 | 120 | 0 | 0 | 0/5 | 0 |
| rt250PublishP50Ms | 1.2 | 1.3 | 8.3333 | 8.3333 | 0/5 | 0.1 |
| rt250PublishP95Ms | 1.6 | 1.61 | 0.625 | 6.25 | 1/5 | 0.095 |
| rt250DomMutationP50Ms | 4.3 | 9.7 | 125.5814 | 85.1351 | 4/5 | 3.15 |
| rt250DomMutationP95Ms | 4.8 | 10.1 | 110.4167 | 100 | 5/5 | 4.2 |
| rt250SubscriptionPeak | 62 | 62 | 0 | 0 | 0/5 | 0 |
| dragMoves | 20 | 20 | 0 | 0 | 0/5 | 0 |
| dragMoveP50Ms | 0.1 | 0.2 | 100 | 33.3333 | 3/5 | 0.05 |
| dragMoveP95Ms | 0.2 | 0.3 | 50 | 46.3415 | 3/5 | 0.095 |
| dragMutationP50Ms | 14 | 14.8 | 5.7143 | 5.7143 | 0/5 | 0.8 |
| dragMutationP95Ms | 15.73 | 16.1 | 2.3522 | 2.3522 | 0/5 | 0.37 |
| pageErrors | 0 | 0 | 0 | 0 | 0/5 | 0 |
| consoleErrors | 0 | 0 | 0 | 0 | 0/5 | 0 |

Per-run load avg (monitor max/mean) and order:
| Run | Pair | Variant | Order | Start | End | load before | load after | monitor max L1 / mean | disturbed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| independent-official-batch-1-warmup-warmup-1-baseline | 1 | baseline | baseline-warmup | 2026-12-15T21:44:53.093Z | 2026-12-15T21:46:02.171Z | 0.87/0.81/1.29 | 0.87/0.84/1.27 | 1.28 / 0.99 | no |
| independent-official-batch-1-warmup-warmup-1-after | 1 | after | after-warmup | 2026-12-15T21:46:02.184Z | 2026-12-15T21:47:11.311Z | 0.87/0.84/1.27 | 0.76/0.8/1.22 | 0.88 / 0.75 | no |
| independent-official-batch-1-measured-pair-01-baseline | 1 | baseline | baseline-first | 2026-12-15T21:47:11.317Z | 2026-12-15T21:48:20.306Z | 0.76/0.8/1.22 | 1.62/0.98/1.25 | 1.62 / 0.85 | no |
| independent-official-batch-1-measured-pair-01-after | 1 | after | baseline-first | 2026-12-15T21:48:20.311Z | 2026-12-15T21:49:29.451Z | 1.62/0.98/1.25 | 1.95/1.21/1.31 | 2.00 / 1.77 | no |
| independent-official-batch-1-measured-pair-02-after | 2 | after | after-first | 2026-12-15T21:49:29.456Z | 2026-12-15T21:50:38.663Z | 1.95/1.21/1.31 | 1.58/1.26/1.32 | 2.11 / 1.78 | YES |
| independent-official-batch-1-measured-pair-02-baseline | 2 | baseline | after-first | 2026-12-15T21:50:38.669Z | 2026-12-15T21:51:47.640Z | 1.58/1.26/1.32 | 1.08/1.17/1.28 | 1.64 / 1.27 | no |
| independent-official-batch-1-measured-pair-03-baseline | 3 | baseline | baseline-first | 2026-12-15T21:51:47.644Z | 2026-12-15T21:52:56.663Z | 1.08/1.17/1.28 | 1.03/1.15/1.26 | 1.31 / 1.10 | no |
| independent-official-batch-1-measured-pair-03-after | 3 | after | baseline-first | 2026-12-15T21:52:56.667Z | 2026-12-15T21:54:05.926Z | 1.03/1.15/1.26 | 1.04/1.1/1.24 | 1.11 / 0.93 | no |
| independent-official-batch-1-measured-pair-04-after | 4 | after | after-first | 2026-12-15T21:54:05.931Z | 2026-12-15T21:55:15.147Z | 1.04/1.1/1.24 | 0.92/1.04/1.2 | 1.04 / 0.90 | no |
| independent-official-batch-1-measured-pair-04-baseline | 4 | baseline | after-first | 2026-12-15T21:55:15.152Z | 2026-12-15T21:56:24.110Z | 0.92/1.04/1.2 | 0.43/0.86/1.13 | 0.92 / 0.60 | no |
| independent-official-batch-1-measured-pair-05-baseline | 5 | baseline | baseline-first | 2026-12-15T21:56:24.115Z | 2026-12-15T21:57:32.981Z | 0.43/0.86/1.13 | 0.77/0.88/1.11 | 0.99 / 0.64 | no |
| independent-official-batch-1-measured-pair-05-after | 5 | after | baseline-first | 2026-12-15T21:57:32.985Z | 2026-12-15T21:58:42.075Z | 0.77/0.88/1.11 | 0.48/0.79/1.06 | 0.94 / 0.71 | no |

Metadata checks: independent-official-batch-1-warmup-warmup-1-baseline: sha=ok, summaryDiff=0; independent-official-batch-1-warmup-warmup-1-after: sha=ok, summaryDiff=0; independent-official-batch-1-measured-pair-01-baseline: sha=ok, summaryDiff=0; independent-official-batch-1-measured-pair-01-after: sha=ok, summaryDiff=0; independent-official-batch-1-measured-pair-02-after: sha=ok, summaryDiff=0; independent-official-batch-1-measured-pair-02-baseline: sha=ok, summaryDiff=0; independent-official-batch-1-measured-pair-03-baseline: sha=ok, summaryDiff=0; independent-official-batch-1-measured-pair-03-after: sha=ok, summaryDiff=0; independent-official-batch-1-measured-pair-04-after: sha=ok, summaryDiff=0; independent-official-batch-1-measured-pair-04-baseline: sha=ok, summaryDiff=0; independent-official-batch-1-measured-pair-05-baseline: sha=ok, summaryDiff=0; independent-official-batch-1-measured-pair-05-after: sha=ok, summaryDiff=0