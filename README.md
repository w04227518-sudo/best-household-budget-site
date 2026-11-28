# best-household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/w04227518-sudo/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/w04227518-sudo/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site for one family — the Riveras: Maya (teacher), Tom (electrician), and kids Leo and Nina. It keeps one honest ledger for November 2026: what came in, what went out, and what is left, with every figure computed from the family's own transaction list.

The dashboard opens with a plain-language verdict ("November is on track"), four headline figures, a Watch-this banner, and a Needs-attention card that names every over-budget category and says exactly which under-budget categories can cover it, dollar for dollar. An Income-this-month card lists each paycheque with its day and amount, with Remove buttons and an add-income form that updates every figure on the page at once. Below sit a hand-drawn spending donut, budget-vs-actual bars for all 12 categories, the next bills due, and recent transactions.

Six pages, all reached from the top navigation: Dashboard, Transactions (add, edit, delete, filter by category, kind and search), Budgets (targets editable in place), Bills & Goals (paid toggles per month, savings goals with add-funds controls), Reports (a six-month income-vs-spending chart, a monthly table, and the five biggest single expenses), and a 50/30/20 Planner that splits the month into needs, wants and savings against the rule's targets. Month arrows switch October, November and December everywhere; December is an honest empty state — planned, nothing spent yet. All state persists in the browser under localStorage, and a footer control resets the sample data.

## Run it

```sh
node --version # 22 or later
# serve app/ as static files, then open it in a browser:
python3 -m http.server 8080 --directory app
# or: npx serve app
```

Static files only: no build step, no network requests, no third-party libraries, system fonts only. The donut and the six-month bar chart are hand-drawn SVG.

---

<sub>Entered on [make.fun](https://make.fun/?ref=d5a50dzy&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
