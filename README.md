# rokethom/black-friday-deal-radar

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/rokethom/black-friday-deal-radar/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/rokethom/black-friday-deal-radar/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday deal finder: 75 deals from Amazon, Best Buy, Dell, Lenovo, HP and Walmart, each read from a named source at a stated time and linked straight to the product page. Every deal is scored against the typical discount in its own category, so a 30% cut on a laptop and a 30% cut on a TV do not read the same.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

To build the hand-in the grader reads:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node --experimental-strip-types main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
