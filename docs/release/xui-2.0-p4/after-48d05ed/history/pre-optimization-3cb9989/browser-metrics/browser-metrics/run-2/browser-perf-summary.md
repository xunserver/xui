# Browser DG-G baseline summary

Source SHA: `3cb9989e1110352fc1912672da104616d9bc128b`
Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.

| Metric | Measured median (5 rounds) | Min | Max | Spread % |
| --- | --- | --- | --- | --- |
| mountToVisibleMs | 14.600 | 13.700 | 18.100 | 30.1 |
| navToVisibleMs | 269.900 | 266.400 | 273.400 | 2.6 |
| scrollFrameP50Ms | 16.700 | 16.700 | 16.700 | 0.0 |
| scrollFrameP95Ms | 33.300 | 33.300 | 33.400 | 0.3 |
| droppedFrames | 27.000 | 25.000 | 53.000 | 103.7 |
| maxMountedRows | 40.000 | 40.000 | 40.000 | 0.0 |
| dragMoveToNextRafP50Ms | 0.200 | 0.200 | 0.200 | 0.0 |
| dragMoveToNextRafP95Ms | 0.305 | 0.305 | 0.505 | 65.6 |
| dragMutationToNextRafP50Ms | 13.700 | 12.650 | 14.500 | 13.5 |
| dragMutationToNextRafP95Ms | 16.400 | 15.715 | 17.600 | 11.5 |
| rt250PublishToRafP50Ms | 1.350 | 1.300 | 1.600 | 22.2 |
| rt250PublishToRafP95Ms | 2.500 | 2.300 | 2.905 | 24.2 |
| rt250DomMutationDelayP50Ms | 11.000 | 5.300 | 15.400 | 91.8 |
| rt250DomMutationDelayP95Ms | 13.185 | 7.100 | 16.200 | 69.0 |
| rt250TickCount | 120.000 | 120.000 | 121.000 | 0.8 |
| rt250SubscriptionPeak | 62.000 | 62.000 | 62.000 | 0.0 |
| rt20PublishToRafP50Ms | 7.300 | 2.250 | 11.000 | 119.9 |
| rt20PublishToRafP95Ms | 10.000 | 4.200 | 13.200 | 90.0 |
| rt20DomMutationDelayP50Ms | 13.650 | 12.300 | 14.500 | 16.1 |
| rt20DomMutationDelayP95Ms | 16.425 | 16.200 | 17.500 | 7.9 |
| rt20TickCount | 600.000 | 600.000 | 600.000 | 0.0 |
| rt20SubscriptionPeak | 80.000 | 80.000 | 80.000 | 0.0 |
| rt20LongTasks | 1.000 | 0.000 | 1.000 | 100.0 |
| tabUnmountMaxSubscriptions | 0.000 | 0.000 | 0.000 | n/a |
| tabRemountSubscriptionMin | 62.000 | 62.000 | 62.000 | 0.0 |

Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.