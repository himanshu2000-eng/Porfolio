# Storage optimization — 2026-12-26

Measurements are file totals for named directories and drive free bytes, not estimates. Drive free space changed during unrelated system activity and is not claimed as savings.

| Component | Before | After | Status |
| --- | ---: | ---: | --- |
| C: available | 17,495,572,480 B | 17,402,494,976 B | Shared drive; change not attributable |
| D: available | 183,481,262,080 B | 183,490,138,112 B | Shared drive; change not attributable |
| Backend `.venv` | 258,626,127 B | 116,127,359 B | 142,498,768 B removed from project environment |
| Frontend `node_modules` | 325,923,402 B | 325,923,402 B | Retained |
| Local model cache | 67,181,330 B | 67,181,330 B | Cleanup rejected; retained |
| C: Hugging Face cache | 91,587,935 B | Not remeasured | Shared; untouched |
| C: Docker local data | 29,016,170,932 B | Not remeasured | Shared; untouched |

Project environment reduction is actual local file reduction; it is not additional C: savings. Vector storage could not be measured without the database service. Python/Node caches, temp and Docker data were not deleted.
