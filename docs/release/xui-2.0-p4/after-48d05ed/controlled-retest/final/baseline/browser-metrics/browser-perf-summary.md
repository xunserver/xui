# Browser DG-G baseline summary

Source SHA: `5d2ce999990d53d77396937b6df602fb64682de9`
Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.

| Metric | Measured median (5 rounds) | Min | Max | Spread % |
| --- | --- | --- | --- | --- |
| mountToVisibleMs | 11.300 | 10.400 | 12.400 | 17.7 |
| navToVisibleMs | 205.900 | 200.200 | 229.000 | 14.0 |
| scrollFrameP50Ms | 16.700 | 16.700 | 16.700 | 0.0 |
| scrollFrameP95Ms | 16.800 | 16.700 | 16.800 | 0.6 |
| droppedFrames | 1.000 | 1.000 | 2.000 | 100.0 |
| maxMountedRows | 40.000 | 40.000 | 40.000 | 0.0 |
| dragMoveToNextRafP50Ms | 0.100 | 0.050 | 0.100 | 50.0 |
| dragMoveToNextRafP95Ms | 0.205 | 0.200 | 0.205 | 2.4 |
| dragMutationToNextRafP50Ms | 13.800 | 13.600 | 14.000 | 2.9 |
| dragMutationToNextRafP95Ms | 15.760 | 15.465 | 16.000 | 3.4 |
| rt250PublishToRafP50Ms | 1.100 | 1.100 | 1.200 | 9.1 |
| rt250PublishToRafP95Ms | 1.505 | 1.300 | 2.200 | 59.8 |
| rt250DomMutationDelayP50Ms | 8.700 | 6.200 | 15.700 | 109.2 |
| rt250DomMutationDelayP95Ms | 9.185 | 8.000 | 16.300 | 90.4 |
| rt250TickCount | 120.000 | 120.000 | 120.000 | 0.0 |
| rt250SubscriptionPeak | 62.000 | 62.000 | 62.000 | 0.0 |
| rt20PublishToRafP50Ms | 1.450 | 1.200 | 4.650 | 237.9 |
| rt20PublishToRafP95Ms | 5.400 | 2.200 | 15.800 | 251.9 |
| rt20DomMutationDelayP50Ms | 14.800 | 14.150 | 15.200 | 7.1 |
| rt20DomMutationDelayP95Ms | 16.400 | 16.200 | 16.400 | 1.2 |
| rt20TickCount | 600.000 | 600.000 | 600.000 | 0.0 |
| rt20SubscriptionPeak | 78.000 | 78.000 | 78.000 | 0.0 |
| rt20LongTasks | 0.000 | 0.000 | 1.000 | n/a |
| tabUnmountMaxSubscriptions | 0.000 | 0.000 | 0.000 | n/a |
| tabRemountSubscriptionMin | 62.000 | 62.000 | 62.000 | 0.0 |

Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.