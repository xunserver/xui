# Browser DG-G baseline summary

Source SHA: `c4dec182e1647a5d858bcbc2e74e12fbb944d3aa`
Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.

| Metric | Measured median (5 rounds) | Min | Max | Spread % |
| --- | --- | --- | --- | --- |
| mountToVisibleMs | 11.700 | 10.900 | 12.400 | 12.8 |
| navToVisibleMs | 197.700 | 194.300 | 202.300 | 4.0 |
| scrollFrameP50Ms | 16.700 | 16.700 | 16.700 | 0.0 |
| scrollFrameP95Ms | 16.800 | 16.700 | 16.800 | 0.6 |
| droppedFrames | 4.000 | 2.000 | 6.000 | 100.0 |
| maxMountedRows | 40.000 | 40.000 | 40.000 | 0.0 |
| dragMoveToNextRafP50Ms | 0.200 | 0.100 | 0.200 | 50.0 |
| dragMoveToNextRafP95Ms | 0.300 | 0.210 | 0.305 | 31.7 |
| dragMutationToNextRafP50Ms | 14.900 | 14.700 | 15.000 | 2.0 |
| dragMutationToNextRafP95Ms | 16.105 | 16.005 | 16.205 | 1.2 |
| rt250PublishToRafP50Ms | 1.200 | 1.200 | 1.300 | 8.3 |
| rt250PublishToRafP95Ms | 1.600 | 1.505 | 2.505 | 62.5 |
| rt250DomMutationDelayP50Ms | 6.000 | 4.400 | 13.600 | 153.3 |
| rt250DomMutationDelayP95Ms | 8.900 | 5.385 | 14.185 | 98.9 |
| rt250TickCount | 120.000 | 120.000 | 121.000 | 0.8 |
| rt250SubscriptionPeak | 62.000 | 62.000 | 62.000 | 0.0 |
| rt20PublishToRafP50Ms | 12.000 | 2.600 | 14.800 | 101.7 |
| rt20PublishToRafP95Ms | 13.700 | 4.200 | 16.300 | 88.3 |
| rt20DomMutationDelayP50Ms | 14.700 | 13.550 | 15.200 | 11.2 |
| rt20DomMutationDelayP95Ms | 16.200 | 16.040 | 16.300 | 1.6 |
| rt20TickCount | 600.000 | 600.000 | 600.000 | 0.0 |
| rt20SubscriptionPeak | 80.000 | 80.000 | 80.000 | 0.0 |
| rt20LongTasks | 0.000 | 0.000 | 0.000 | n/a |
| tabUnmountMaxSubscriptions | 0.000 | 0.000 | 0.000 | n/a |
| tabRemountSubscriptionMin | 62.000 | 62.000 | 62.000 | 0.0 |

Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.