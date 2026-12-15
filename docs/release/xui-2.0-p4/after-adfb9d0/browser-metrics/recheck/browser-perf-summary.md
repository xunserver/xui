# Browser DG-G baseline summary

Source SHA: `c4dec182e1647a5d858bcbc2e74e12fbb944d3aa`
Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.

| Metric | Measured median (5 rounds) | Min | Max | Spread % |
| --- | --- | --- | --- | --- |
| mountToVisibleMs | 11.800 | 11.200 | 24.400 | 111.9 |
| navToVisibleMs | 206.500 | 198.100 | 430.600 | 112.6 |
| scrollFrameP50Ms | 16.700 | 16.700 | 16.700 | 0.0 |
| scrollFrameP95Ms | 16.800 | 16.700 | 66.700 | 297.6 |
| droppedFrames | 5.000 | 3.000 | 149.000 | 2920.0 |
| maxMountedRows | 40.000 | 40.000 | 40.000 | 0.0 |
| dragMoveToNextRafP50Ms | 0.100 | 0.100 | 0.200 | 100.0 |
| dragMoveToNextRafP95Ms | 0.205 | 0.205 | 0.300 | 46.3 |
| dragMutationToNextRafP50Ms | 14.900 | 14.800 | 15.050 | 1.7 |
| dragMutationToNextRafP95Ms | 16.105 | 16.000 | 16.205 | 1.3 |
| rt250PublishToRafP50Ms | 1.200 | 1.100 | 1.300 | 16.7 |
| rt250PublishToRafP95Ms | 1.600 | 1.505 | 2.705 | 75.0 |
| rt250DomMutationDelayP50Ms | 10.700 | 4.600 | 14.800 | 95.3 |
| rt250DomMutationDelayP95Ms | 15.300 | 10.850 | 16.400 | 36.3 |
| rt250TickCount | 120.000 | 120.000 | 121.000 | 0.8 |
| rt250SubscriptionPeak | 62.000 | 62.000 | 62.000 | 0.0 |
| rt20PublishToRafP50Ms | 4.900 | 1.200 | 6.850 | 115.3 |
| rt20PublishToRafP95Ms | 8.300 | 5.500 | 17.700 | 147.0 |
| rt20DomMutationDelayP50Ms | 14.900 | 13.750 | 15.800 | 13.8 |
| rt20DomMutationDelayP95Ms | 16.300 | 16.000 | 25.800 | 60.1 |
| rt20TickCount | 600.000 | 598.000 | 600.000 | 0.3 |
| rt20SubscriptionPeak | 80.000 | 80.000 | 80.000 | 0.0 |
| rt20LongTasks | 0.000 | 0.000 | 2.000 | n/a |
| tabUnmountMaxSubscriptions | 0.000 | 0.000 | 0.000 | n/a |
| tabRemountSubscriptionMin | 62.000 | 62.000 | 62.000 | 0.0 |

Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.