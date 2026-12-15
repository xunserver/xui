# Browser DG-G baseline summary

Source SHA: `3cb9989e1110352fc1912672da104616d9bc128b`
Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.

| Metric | Measured median (5 rounds) | Min | Max | Spread % |
| --- | --- | --- | --- | --- |
| mountToVisibleMs | 11.500 | 11.300 | 13.000 | 14.8 |
| navToVisibleMs | 217.100 | 207.800 | 282.000 | 34.2 |
| scrollFrameP50Ms | 16.700 | 16.700 | 16.700 | 0.0 |
| scrollFrameP95Ms | 16.800 | 16.800 | 33.300 | 98.2 |
| droppedFrames | 5.000 | 3.000 | 18.000 | 300.0 |
| maxMountedRows | 40.000 | 40.000 | 40.000 | 0.0 |
| dragMoveToNextRafP50Ms | 0.200 | 0.100 | 0.200 | 50.0 |
| dragMoveToNextRafP95Ms | 0.300 | 0.200 | 0.305 | 35.0 |
| dragMutationToNextRafP50Ms | 15.000 | 14.900 | 15.100 | 1.3 |
| dragMutationToNextRafP95Ms | 16.105 | 16.100 | 16.540 | 2.7 |
| rt250PublishToRafP50Ms | 1.200 | 1.200 | 1.200 | 0.0 |
| rt250PublishToRafP95Ms | 1.500 | 1.405 | 1.600 | 13.0 |
| rt250DomMutationDelayP50Ms | 13.100 | 3.950 | 13.500 | 72.9 |
| rt250DomMutationDelayP95Ms | 13.700 | 5.000 | 14.100 | 66.4 |
| rt250TickCount | 120.000 | 120.000 | 120.000 | 0.0 |
| rt250SubscriptionPeak | 62.000 | 62.000 | 62.000 | 0.0 |
| rt20PublishToRafP50Ms | 4.400 | 1.500 | 11.700 | 231.8 |
| rt20PublishToRafP95Ms | 6.000 | 5.500 | 13.200 | 128.3 |
| rt20DomMutationDelayP50Ms | 13.500 | 13.050 | 14.600 | 11.5 |
| rt20DomMutationDelayP95Ms | 16.200 | 16.140 | 16.200 | 0.4 |
| rt20TickCount | 600.000 | 600.000 | 600.000 | 0.0 |
| rt20SubscriptionPeak | 80.000 | 80.000 | 80.000 | 0.0 |
| rt20LongTasks | 0.000 | 0.000 | 0.000 | n/a |
| tabUnmountMaxSubscriptions | 0.000 | 0.000 | 0.000 | n/a |
| tabRemountSubscriptionMin | 62.000 | 62.000 | 62.000 | 0.0 |

Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.