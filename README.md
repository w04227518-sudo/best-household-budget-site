# best-household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/w04227518-sudo/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/w04227518-sudo/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site for one family — Maya, Tom, Leo and
Nina Rivera. It shows the month at a glance (income, spending, what is left,
and the savings rate), a hand-drawn breakdown of spending by category,
budget targets against what was actually spent, every transaction with
add / edit / delete and filters, the month's recurring bills with paid
toggles, and three savings goals you can add money to. Everything is saved
in the browser, so the numbers are still there when you come back.

## Run it

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080/ in a desktop or phone browser. No build
step, no network requests: the site is static files only.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies app/ and screenshots/ into out/ and writes out/dossier.json.

---

<sub>Entered on [make.fun](https://make.fun/?ref=yunge0163&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
