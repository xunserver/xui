# Browser DG-G baseline summary

Source SHA: `5d2ce999990d53d77396937b6df602fb64682de9`
Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.

| Metric | Measured median (5 rounds) | Min | Max | Spread % |
| --- | --- | --- | --- | --- |
| mountToVisibleMs | 10.700 | 10.100 | 12.800 | 25.2 |
| navToVisibleMs | 198.500 | 196.700 | 227.400 | 15.5 |
| scrollFrameP50Ms | 16.700 | 16.700 | 16.700 | 0.0 |
| scrollFrameP95Ms | 16.755 | 16.700 | 33.300 | 99.1 |
| droppedFrames | 1.000 | 1.000 | 16.000 | 1500.0 |
| maxMountedRows | 40.000 | 40.000 | 40.000 | 0.0 |
| dragMoveToNextRafP50Ms | 0.100 | 0.100 | 0.100 | 0.0 |
| dragMoveToNextRafP95Ms | 0.205 | 0.200 | 0.210 | 4.9 |
| dragMutationToNextRafP50Ms | 14.100 | 14.100 | 14.600 | 3.5 |
| dragMutationToNextRafP95Ms | 15.635 | 15.575 | 17.680 | 13.5 |
| rt250PublishToRafP50Ms | 1.150 | 1.100 | 1.300 | 17.4 |
| rt250PublishToRafP95Ms | 1.500 | 1.400 | 2.000 | 40.0 |
| rt250DomMutationDelayP50Ms | 8.400 | 5.850 | 10.900 | 60.1 |
| rt250DomMutationDelayP95Ms | 9.000 | 7.800 | 11.940 | 46.0 |
| rt250TickCount | 120.000 | 120.000 | 120.000 | 0.0 |
| rt250SubscriptionPeak | 62.000 | 62.000 | 62.000 | 0.0 |
| rt20PublishToRafP50Ms | 2.100 | 1.100 | 7.850 | 321.4 |
| rt20PublishToRafP95Ms | 6.000 | 2.000 | 17.205 | 253.4 |
| rt20DomMutationDelayP50Ms | 14.900 | 13.400 | 15.700 | 15.4 |
| rt20DomMutationDelayP95Ms | 16.400 | 16.200 | 19.200 | 18.3 |
| rt20TickCount | 600.000 | 600.000 | 600.000 | 0.0 |
| rt20SubscriptionPeak | 78.000 | 78.000 | 80.000 | 2.6 |
| rt20LongTasks | 0.000 | 0.000 | 1.000 | n/a |
| tabUnmountMaxSubscriptions | 0.000 | 0.000 | 0.000 | n/a |
| tabRemountSubscriptionMin | 62.000 | 62.000 | 62.000 | 0.0 |

Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.