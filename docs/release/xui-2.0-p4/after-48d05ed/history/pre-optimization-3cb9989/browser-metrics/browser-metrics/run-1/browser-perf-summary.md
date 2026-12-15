# Browser DG-G baseline summary

Source SHA: `3cb9989e1110352fc1912672da104616d9bc128b`
Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.

| Metric | Measured median (5 rounds) | Min | Max | Spread % |
| --- | --- | --- | --- | --- |
| mountToVisibleMs | 14.400 | 12.500 | 15.200 | 18.7 |
| navToVisibleMs | 265.900 | 235.900 | 295.900 | 22.6 |
| scrollFrameP50Ms | 16.700 | 16.700 | 16.700 | 0.0 |
| scrollFrameP95Ms | 33.300 | 25.875 | 33.400 | 22.6 |
| droppedFrames | 30.000 | 11.000 | 60.000 | 163.3 |
| maxMountedRows | 40.000 | 40.000 | 40.000 | 0.0 |
| dragMoveToNextRafP50Ms | 0.200 | 0.150 | 0.200 | 25.0 |
| dragMoveToNextRafP95Ms | 0.305 | 0.210 | 0.405 | 63.9 |
| dragMutationToNextRafP50Ms | 14.800 | 13.700 | 15.000 | 8.8 |
| dragMutationToNextRafP95Ms | 16.200 | 16.000 | 17.075 | 6.6 |
| rt250PublishToRafP50Ms | 1.300 | 1.200 | 1.500 | 23.1 |
| rt250PublishToRafP95Ms | 2.305 | 1.500 | 2.700 | 52.1 |
| rt250DomMutationDelayP50Ms | 8.900 | 4.100 | 13.200 | 102.2 |
| rt250DomMutationDelayP95Ms | 11.455 | 5.085 | 14.270 | 80.2 |
| rt250TickCount | 120.000 | 120.000 | 121.000 | 0.8 |
| rt250SubscriptionPeak | 62.000 | 62.000 | 62.000 | 0.0 |
| rt20PublishToRafP50Ms | 6.000 | 1.500 | 10.600 | 151.7 |
| rt20PublishToRafP95Ms | 9.705 | 2.800 | 16.400 | 140.1 |
| rt20DomMutationDelayP50Ms | 14.100 | 12.650 | 15.200 | 18.1 |
| rt20DomMutationDelayP95Ms | 16.230 | 16.100 | 17.320 | 7.5 |
| rt20TickCount | 600.000 | 600.000 | 600.000 | 0.0 |
| rt20SubscriptionPeak | 80.000 | 80.000 | 80.000 | 0.0 |
| rt20LongTasks | 0.000 | 0.000 | 1.000 | n/a |
| tabUnmountMaxSubscriptions | 0.000 | 0.000 | 0.000 | n/a |
| tabRemountSubscriptionMin | 62.000 | 62.000 | 62.000 | 0.0 |

Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.