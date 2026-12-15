# Browser DG-G baseline summary

Source SHA: `5d2ce999990d53d77396937b6df602fb64682de9`
Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.

| Metric | Measured median (5 rounds) | Min | Max | Spread % |
| --- | --- | --- | --- | --- |
| mountToVisibleMs | 14.700 | 13.300 | 17.600 | 29.3 |
| navToVisibleMs | 273.400 | 245.900 | 318.500 | 26.6 |
| scrollFrameP50Ms | 16.700 | 16.700 | 16.700 | 0.0 |
| scrollFrameP95Ms | 33.300 | 33.255 | 33.400 | 0.4 |
| droppedFrames | 14.000 | 12.000 | 41.000 | 207.1 |
| maxMountedRows | 40.000 | 40.000 | 40.000 | 0.0 |
| dragMoveToNextRafP50Ms | 0.100 | 0.100 | 0.200 | 100.0 |
| dragMoveToNextRafP95Ms | 0.205 | 0.200 | 0.300 | 48.8 |
| dragMutationToNextRafP50Ms | 13.050 | 12.400 | 13.850 | 11.1 |
| dragMutationToNextRafP95Ms | 16.785 | 16.390 | 16.885 | 2.9 |
| rt250PublishToRafP50Ms | 1.300 | 1.100 | 1.400 | 23.1 |
| rt250PublishToRafP95Ms | 2.305 | 1.900 | 2.400 | 21.7 |
| rt250DomMutationDelayP50Ms | 4.800 | 4.400 | 7.800 | 70.8 |
| rt250DomMutationDelayP95Ms | 7.755 | 6.480 | 16.400 | 127.9 |
| rt250TickCount | 120.000 | 120.000 | 121.000 | 0.8 |
| rt250SubscriptionPeak | 62.000 | 62.000 | 62.000 | 0.0 |
| rt20PublishToRafP50Ms | 8.900 | 3.650 | 12.800 | 102.8 |
| rt20PublishToRafP95Ms | 11.300 | 6.500 | 17.700 | 99.1 |
| rt20DomMutationDelayP50Ms | 14.400 | 14.000 | 15.300 | 9.0 |
| rt20DomMutationDelayP95Ms | 16.800 | 16.400 | 18.190 | 10.7 |
| rt20TickCount | 600.000 | 600.000 | 600.000 | 0.0 |
| rt20SubscriptionPeak | 80.000 | 78.000 | 80.000 | 2.5 |
| rt20LongTasks | 1.000 | 0.000 | 1.000 | 100.0 |
| tabUnmountMaxSubscriptions | 0.000 | 0.000 | 0.000 | n/a |
| tabRemountSubscriptionMin | 62.000 | 62.000 | 62.000 | 0.0 |

Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.