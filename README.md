# best-household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/w04227518-sudo/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/w04227518-sudo/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger — a household budget planner that runs entirely in the browser. See income, spending and savings at a glance, track every transaction, set a monthly budget per category, keep recurring bills on time, and watch savings goals grow. All data stays in the browser (local storage); nothing is sent anywhere.

## Run it

```sh
python3 -m http.server --directory app 8080
```

Then open http://localhost:8080 — no build step, no network requests, plain static files under `app/`.

## What it does

- **Dashboard** — income, spending, money left and savings rate for the month; spending by category as a hand-drawn SVG donut; budget vs actual bars; bills coming up; recent transactions.
- **Transactions** — add, edit and delete income and expenses; filter by category, type and search; running totals per month.
- **Budgets** — a monthly target per category with progress bars and over/under states; targets save the moment you change them.
- **Bills & Goals** — recurring bills with due dates and paid toggles; savings goals with progress and quick add buttons.
- **Month navigation** — move between months; each month keeps its own transactions, bills and totals. Sample data for the Rivera household (October–December 2026) is built in; reset it any time from the footer.

---

<sub>Entered on [make.fun](https://make.fun/?ref=d5a50dzy&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
