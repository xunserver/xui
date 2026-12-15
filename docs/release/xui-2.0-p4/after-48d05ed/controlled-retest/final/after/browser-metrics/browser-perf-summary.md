# Browser DG-G baseline summary

Source SHA: `48d05edcd0c555a7f1faae5fdec7cc28db447580`
Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.

| Metric | Measured median (5 rounds) | Min | Max | Spread % |
| --- | --- | --- | --- | --- |
| mountToVisibleMs | 9.700 | 9.300 | 10.500 | 12.4 |
| navToVisibleMs | 202.200 | 201.500 | 225.600 | 11.9 |
| scrollFrameP50Ms | 16.700 | 16.700 | 16.700 | 0.0 |
| scrollFrameP95Ms | 16.800 | 16.700 | 16.800 | 0.6 |
| droppedFrames | 1.000 | 1.000 | 1.000 | 0.0 |
| maxMountedRows | 40.000 | 40.000 | 40.000 | 0.0 |
| dragMoveToNextRafP50Ms | 0.150 | 0.100 | 0.200 | 66.7 |
| dragMoveToNextRafP95Ms | 0.205 | 0.200 | 0.305 | 51.2 |
| dragMutationToNextRafP50Ms | 14.900 | 14.800 | 15.100 | 2.0 |
| dragMutationToNextRafP95Ms | 16.200 | 16.005 | 16.670 | 4.1 |
| rt250PublishToRafP50Ms | 1.200 | 1.200 | 1.300 | 8.3 |
| rt250PublishToRafP95Ms | 1.500 | 1.400 | 1.600 | 13.3 |
| rt250DomMutationDelayP50Ms | 10.900 | 4.000 | 11.900 | 72.5 |
| rt250DomMutationDelayP95Ms | 11.585 | 9.485 | 12.500 | 26.0 |
| rt250TickCount | 120.000 | 120.000 | 120.000 | 0.0 |
| rt250SubscriptionPeak | 62.000 | 62.000 | 62.000 | 0.0 |
| rt20PublishToRafP50Ms | 1.900 | 1.300 | 4.000 | 142.1 |
| rt20PublishToRafP95Ms | 5.400 | 2.200 | 15.200 | 240.7 |
| rt20DomMutationDelayP50Ms | 15.300 | 15.150 | 15.500 | 2.3 |
| rt20DomMutationDelayP95Ms | 16.200 | 16.000 | 18.625 | 16.2 |
| rt20TickCount | 600.000 | 600.000 | 600.000 | 0.0 |
| rt20SubscriptionPeak | 80.000 | 80.000 | 80.000 | 0.0 |
| rt20LongTasks | 0.000 | 0.000 | 0.000 | n/a |
| tabUnmountMaxSubscriptions | 0.000 | 0.000 | 0.000 | n/a |
| tabRemountSubscriptionMin | 62.000 | 62.000 | 62.000 | 0.0 |

Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.