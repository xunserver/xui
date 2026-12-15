# Browser DG-G baseline summary

Source SHA: `5d2ce999990d53d77396937b6df602fb64682de9`
Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.

| Metric | Measured median (5 rounds) | Min | Max | Spread % |
| --- | --- | --- | --- | --- |
| mountToVisibleMs | 10.700 | 10.500 | 12.100 | 15.0 |
| navToVisibleMs | 193.100 | 186.800 | 208.800 | 11.4 |
| scrollFrameP50Ms | 16.700 | 16.700 | 16.700 | 0.0 |
| scrollFrameP95Ms | 16.800 | 16.700 | 16.800 | 0.6 |
| droppedFrames | 1.000 | 1.000 | 1.000 | 0.0 |
| maxMountedRows | 40.000 | 40.000 | 40.000 | 0.0 |
| dragMoveToNextRafP50Ms | 0.100 | 0.050 | 0.100 | 50.0 |
| dragMoveToNextRafP95Ms | 0.200 | 0.200 | 0.200 | 0.0 |
| dragMutationToNextRafP50Ms | 14.050 | 13.900 | 14.200 | 2.1 |
| dragMutationToNextRafP95Ms | 15.500 | 15.205 | 16.600 | 9.0 |
| rt250PublishToRafP50Ms | 1.200 | 1.100 | 1.300 | 16.7 |
| rt250PublishToRafP95Ms | 1.505 | 1.500 | 1.700 | 13.3 |
| rt250DomMutationDelayP50Ms | 9.400 | 7.700 | 13.200 | 58.5 |
| rt250DomMutationDelayP95Ms | 10.000 | 8.300 | 13.800 | 55.0 |
| rt250TickCount | 120.000 | 120.000 | 121.000 | 0.8 |
| rt250SubscriptionPeak | 62.000 | 62.000 | 62.000 | 0.0 |
| rt20PublishToRafP50Ms | 1.800 | 1.100 | 9.900 | 488.9 |
| rt20PublishToRafP95Ms | 8.000 | 3.500 | 17.500 | 175.0 |
| rt20DomMutationDelayP50Ms | 14.800 | 14.600 | 15.700 | 7.4 |
| rt20DomMutationDelayP95Ms | 16.200 | 16.200 | 16.300 | 0.6 |
| rt20TickCount | 600.000 | 600.000 | 600.000 | 0.0 |
| rt20SubscriptionPeak | 78.000 | 78.000 | 78.000 | 0.0 |
| rt20LongTasks | 0.000 | 0.000 | 0.000 | n/a |
| tabUnmountMaxSubscriptions | 0.000 | 0.000 | 0.000 | n/a |
| tabRemountSubscriptionMin | 62.000 | 62.000 | 62.000 | 0.0 |

Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.