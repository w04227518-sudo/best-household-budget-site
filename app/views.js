// Page renderers. Each returns an HTML string for the shown month.
// All figures come from calc.js; this file only lays them out.

import { BILLS, CATEGORIES, categoryById, MONTH_NAMES } from './data.js';
import {
  biggestExpenses, historyRows, incomeRows, money, monthName,
  monthTotals, needsAttention, plannerSplit, shortMonth, spendByCategory, txnsOfMonth, watchThis,
} from './calc.js';
import { donutChart, historyBars } from './charts.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function catDot(catId) {
  const c = categoryById(catId);
  return `<span class="dot" style="background:${c.color}"></span>`;
}

function signed(t) {
  return t.kind === 'income' ? '+' + money(t.amount) : '−' + money(t.amount);
}

function nextMonthKey(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m, 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

// ---------------- Dashboard ----------------

export function dashboardView(state, month, ui) {
  const t = monthTotals(state, month);
  const spend = spendByCategory(state, month);
  const watch = watchThis(state, month);
  const attention = needsAttention(state, month);
  const monthShort = MONTH_NAMES[Number(month.split('-')[1]) - 1];

  const verdict = t.rate >= 0.3 ? `${monthShort} is on track` : `${monthShort} is tight`;
  const savedPct = Math.round(t.rate * 100);
  const daily = t.left > 0 ? t.left / t.days : 0;

  let watchHtml = '';
  if (watch.items.length) {
    const parts = watch.items.map((i) =>
      `${i.name} ${i.pct}% (${money(Math.abs(i.over))} ${i.over > 0 ? 'over' : 'left'})`);
    watchHtml = `<p><strong>Watch this:</strong> ${parts.join(' · ')}.`
      + (watch.biggest
        ? ` Biggest single expense: ${esc(watch.biggest.desc)}, ${money(watch.biggest.amount)} on ${watch.biggest.date}.`
        : '')
      + '</p>';
  }

  let needsHtml = '';
  if (!attention.length) {
    needsHtml = '<p>Nothing needs attention this month — every category is within budget.</p>';
  } else {
    needsHtml = '<ul class="attention-list">' + attention.map((row) => {
      const covers = row.covers.map((c) =>
        `${money(c.take)} from ${esc(c.from)} (${money(c.slackBefore)} slack)`).join(' and ');
      const tail = row.uncovered > 0.005
        ? ` ${money(row.uncovered)} still uncovered.`
        : '';
      return `<li><strong>${esc(row.name)} is ${money(row.over)} over</strong> — cover ${covers}.${tail}</li>`;
    }).join('') + '</ul>';
  }

  const segments = CATEGORIES.map((c) => ({ name: c.name, color: c.color, amount: spend[c.id] }));
  const legend = CATEGORIES.map((c) =>
    `<li><span class="dot" style="background:${c.color}"></span>${c.name}<span class="amt">${money(spend[c.id])}</span></li>`).join('');

  const targetTotal = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  const bars = CATEGORIES.map((c) => {
    const spent = spend[c.id];
    const target = state.budgets[c.id];
    const pct = target > 0 ? Math.min((spent / target) * 100, 100) : 0;
    const diff = spent - target;
    const tag = diff > 0.005
      ? `<span class="tag over">+${money(diff)} over</span>`
      : diff < -0.005
        ? `<span class="tag">${money(-diff)} left</span>`
        : '<span class="tag">on target</span>';
    return `<div class="bar-row">
      <span class="bar-name">${catDot(c.id)}${c.name}</span>
      <span class="bar-amount">${money(spent)} of ${money(target)}</span>
      <span class="bar-track"><span class="bar-fill ${diff > 0.005 ? 'over' : ''}" style="width:${pct}%"></span></span>
      ${tag}</div>`;
  }).join('');

  // Due next: next three unpaid bills of the shown month; if all are paid,
  // show the first three bills of the following month instead.
  const paid = state.paid[month] || {};
  const unpaid = BILLS.filter((b) => !paid[b.id]);
  let dueHtml = '';
  if (unpaid.length) {
    dueHtml = unpaid.slice(0, 3).map((b) =>
      `<div class="due-row"><div><strong>${esc(b.name)}</strong><div class="muted">due day ${b.day} · ${esc(b.method)}</div></div><span class="amt">${money(b.amount)}</span></div>`).join('');
  } else {
    const nm = nextMonthKey(month);
    dueHtml = `<p class="muted">${t.name} is all paid — here is ${monthName(nm)}:</p>` +
      BILLS.slice(0, 3).map((b) =>
        `<div class="due-row"><div><strong>${esc(b.name)}</strong><div class="muted">due day ${b.day} · ${esc(b.method)}</div></div><span class="amt">${money(b.amount)}</span></div>`).join('');
  }

  const recent = [...state.transactions]
    .filter((x) => x.date.startsWith(month))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1))
    .slice(0, 4)
    .map((x) => `<div class="txn-row"><div><strong>${esc(x.desc)}</strong><div class="muted">${x.date} · ${esc(categoryById(x.cat).name)}</div></div><span class="amt ${x.kind}">${signed(x)}</span></div>`)
    .join('');

  const incomes = incomeRows(state, month);
  const incomeHtml = incomes.length
    ? incomes.map((x) => `<div class="income-row${ui && ui.flashId === x.id ? ' row-enter' : ''}" data-txn="${x.id}">
        <span class="income-day">day ${Number(x.date.slice(8, 10))}</span>
        <span class="income-desc">${esc(x.desc)}</span>
        <span class="amt income">${money(x.amount)}</span>
        <button class="btn-small" data-action="income-remove" data-id="${x.id}">Remove</button>
      </div>`).join('')
    : '<p class="muted">No income recorded this month yet.</p>';

  return `
  <section class="verdict">
    <h1>${verdict}</h1>
    <p class="verdict-sub">Saved ${savedPct}% — ${money(t.left)} of ${money(t.income)} stays in the household.</p>
    <p class="muted">The Rivera household — Maya, Tom, Leo and Nina — keeping ${t.name} honest: what came in, what went out, and what is left.</p>
  </section>
  <section class="kpi-row">
    <div class="kpi"><span class="kpi-label">Income</span><span class="kpi-value">${money(t.income)}</span><span class="kpi-sub">money in</span></div>
    <div class="kpi"><span class="kpi-label">Spent</span><span class="kpi-value">${money(t.spent)}</span><span class="kpi-sub">${t.count} transactions</span></div>
    <div class="kpi"><span class="kpi-label">Left to spend</span><span class="kpi-value">${money(t.left)}</span><span class="kpi-sub">about ${money(daily)} a day across ${monthShort}</span></div>
    <div class="kpi"><span class="kpi-label">Savings rate</span><span class="kpi-value">${savedPct}%</span><span class="kpi-sub">${money(t.left)} saved</span></div>
  </section>
  <div class="watch">${watchHtml}</div>
  <section class="card needs">
    <h2>Needs attention</h2>
    ${needsHtml}
  </section>
  <div class="trio">
    <section class="card">
      <h2>Due next</h2>
      ${dueHtml}
    </section>
    <section class="card">
      <h2>Recent transactions</h2>
      ${recent || '<p class="muted">Nothing spent yet this month.</p>'}
    </section>
    <section class="card income-card">
      <h2>Income this month</h2>
      ${incomeHtml}
      <div class="income-total"><span>Total in</span><span class="amt income">${money(t.income)}</span></div>
      <form id="income-form" class="income-form">
        <input name="desc" type="text" placeholder="e.g. Side job — Tom" required maxlength="80">
        <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required>
        <button class="btn" type="submit">Add income</button>
      </form>
    </section>
  </div>
  <div class="duo">
    <section class="card donut-card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(segments, t.spent)}</div>
      <ul class="legend">${legend}</ul>
    </section>
    <section class="card">
      <h2>Budget vs actual</h2>
      <p class="muted">Targets total ${money(targetTotal)} a month.</p>
      ${bars}
    </section>
  </div>`;
}

// ---------------- Transactions ----------------

export function transactionsView(state, month, ui) {
  const t = monthTotals(state, month);
  const all = txnsOfMonth(state, month);
  const f = ui.filters;
  const shown = all.filter((x) =>
    (f.cat === 'all' || x.cat === f.cat)
    && (f.kind === 'all' || x.kind === f.kind)
    && (!f.q || (x.desc + ' ' + categoryById(x.cat).name).toLowerCase().includes(f.q.toLowerCase())));
  const sorted = [...shown].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));

  const summary = `<p id="txn-summary" class="page-sub">${shown.length} shown · in ${money(t.income)} · out ${money(t.spent)}</p>`;

  const catOptions = ['<option value="all">All categories</option>']
    .concat(CATEGORIES.map((c) => `<option value="${c.id}" ${f.cat === c.id ? 'selected' : ''}>${c.name}</option>`)).join('');
  const kindOptions = ['all', 'income', 'expense'].map((k) =>
    `<option value="${k}" ${f.kind === k ? 'selected' : ''}>${k === 'all' ? 'Income & expenses' : k[0].toUpperCase() + k.slice(1)}</option>`).join('');

  const rows = sorted.map((x) => {
    if (ui.editingId === x.id) {
      return `<tr class="edit-row">
        <td><input type="date" id="edit-date" value="${x.date}"></td>
        <td><input type="text" id="edit-desc" value="${esc(x.desc)}" maxlength="80"></td>
        <td><select id="edit-cat">${CATEGORIES.map((c) => `<option value="${c.id}" ${c.id === x.cat ? 'selected' : ''}>${c.name}</option>`).join('')}</select></td>
        <td><select id="edit-kind"><option value="expense" ${x.kind === 'expense' ? 'selected' : ''}>Expense</option><option value="income" ${x.kind === 'income' ? 'selected' : ''}>Income</option></select></td>
        <td><input type="number" id="edit-amount" min="0.01" step="0.01" value="${x.amount}"></td>
        <td><button class="btn-small" data-action="txn-save" data-id="${x.id}">Save</button> <button class="btn-small" data-action="txn-cancel">Cancel</button></td>
      </tr>`;
    }
    return `<tr>
      <td>${x.date}</td>
      <td><strong>${esc(x.desc)}</strong>${x.note ? `<div class="muted">${esc(x.note)}</div>` : ''}</td>
      <td>${catDot(x.cat)}${esc(categoryById(x.cat).name)}</td>
      <td class="amt ${x.kind}">${signed(x)}</td>
      <td><button class="btn-small" data-action="txn-edit" data-id="${x.id}">Edit</button> <button class="btn-small" data-action="txn-delete" data-id="${x.id}">Delete</button></td>
    </tr>`;
  }).join('');

  return `
  <h1>Transactions — ${t.name}</h1>
  ${summary}
  <section class="card filters">
    <label>Category <select id="filter-cat">${catOptions}</select></label>
    <label>Type <select id="filter-kind">${kindOptions}</select></label>
    <label>Search <input id="filter-q" type="text" placeholder="e.g. Green Mart" value="${esc(f.q)}"></label>
  </section>
  <section class="card">
    <h2>Add a transaction</h2>
    <form id="txn-form" class="txn-form">
      <label>Date <input name="date" type="date" value="${month}-27" required></label>
      <label>Description <input name="desc" type="text" placeholder="What was it?" required maxlength="80"></label>
      <label>Category <select name="cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
      <label>Type <select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Amount <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button class="btn" type="submit">Add transaction</button>
    </form>
  </section>
  <section class="card">
    <table class="txn-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead>
      <tbody id="txn-list">${rows || '<tr><td colspan="5" class="muted">No transactions match these filters.</td></tr>'}</tbody>
    </table>
    ${all.length === 0 ? '<p class="muted">This month is planned, nothing spent yet — add the first transaction above.</p>' : ''}
  </section>`;
}

// ---------------- Budgets ----------------

export function budgetsView(state, month) {
  const spend = spendByCategory(state, month);
  const targetTotal = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  const rows = CATEGORIES.map((c) => {
    const spent = spend[c.id];
    const target = state.budgets[c.id];
    const pct = target > 0 ? Math.min((spent / target) * 100, 100) : 0;
    const diff = spent - target;
    const tag = diff > 0.005
      ? `<span class="tag over">+${money(diff)} over</span>`
      : diff < -0.005
        ? `<span class="tag">${money(-diff)} left</span>`
        : '<span class="tag">on target</span>';
    return `<div class="bar-row budget-row">
      <span class="bar-name">${catDot(c.id)}${c.name}</span>
      <span class="bar-target"><input type="number" min="0" step="1" value="${target}" data-action="budget-target" data-cat="${c.id}" aria-label="${c.name} monthly target"></span>
      <span class="bar-amount">${money(spent)} spent</span>
      <span class="bar-track"><span class="bar-fill ${diff > 0.005 ? 'over' : ''}" style="width:${pct}%"></span></span>
      ${tag}</div>`;
  }).join('');

  return `
  <h1>Budgets — ${monthName(month)}</h1>
  <p class="page-sub">Monthly targets total ${money(targetTotal)}. Change a target in place and the dashboard, Reports and Planner update at once.</p>
  <section class="card">${rows}</section>
  <section class="card link-card">
    <h2>See how the split looks</h2>
    <p>Needs, wants and savings against the 50/30/20 rule for ${monthName(month)}.</p>
    <a class="btn" href="#/planner">Open the 50/30/20 planner →</a>
  </section>`;
}

// ---------------- Bills & Goals ----------------

export function billsView(state, month) {
  const paid = state.paid[month] || {};
  const dueTotal = BILLS.reduce((a, b) => a + (paid[b.id] ? 0 : b.amount), 0);
  const billsHtml = BILLS.map((b) => `<div class="bill-row">
      <label class="bill-check"><input type="checkbox" data-action="bill-toggle" data-id="${b.id}" ${paid[b.id] ? 'checked' : ''}> <span class="bill-paid">${paid[b.id] ? 'Paid' : 'Unpaid'}</span></label>
      <div class="bill-main"><strong>${esc(b.name)}</strong><div class="muted">due day ${b.day} · ${esc(categoryById(b.cat).name)} · ${esc(b.method)}</div></div>
      <span class="amt">${money(b.amount)}</span>
    </div>`).join('');

  const goalsHtml = state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    return `<div class="goal">
      <div class="goal-head"><strong>${esc(g.name)}</strong><span>${money(g.saved)} of ${money(g.target)} · ${pct}%</span></div>
      <div class="goal-note muted">${esc(g.note)}</div>
      <div class="bar-track goal-bar"><span class="bar-fill" style="width:${Math.min(pct, 100)}%"></span></div>
      <div class="goal-actions">
        <button class="btn-small" data-action="goal-add" data-id="${g.id}" data-amount="25">+$25</button>
        <button class="btn-small" data-action="goal-add" data-id="${g.id}" data-amount="50">+$50</button>
        <button class="btn-small" data-action="goal-add" data-id="${g.id}" data-amount="100">+$100</button>
        <form class="goal-form" data-goal="${g.id}">
          <input type="number" min="1" step="1" placeholder="Custom amount" required aria-label="Custom amount for ${esc(g.name)}">
          <button class="btn-small" type="submit">Add funds</button>
        </form>
      </div>
    </div>`;
  }).join('');

  return `
  <h1>Bills &amp; Goals — ${monthName(month)}</h1>
  <p class="page-sub">${money(dueTotal)} still unpaid this month.</p>
  <section class="card">
    <h2>Recurring bills</h2>
    ${billsHtml}
  </section>
  <section class="card">
    <h2>Savings goals</h2>
    ${goalsHtml}
  </section>`;
}

// ---------------- Reports ----------------

export function reportsView(state) {
  const rows = historyRows(state);
  const chartMonths = rows.map((r) => ({ label: shortMonth(r.month), income: r.income, spent: r.spent }));
  const best = [...rows].sort((a, b) => b.rate - a.rate)[0];
  const tight = [...rows].sort((a, b) => a.rate - b.rate)[0];
  const tableRows = rows.map((r) => `<tr>
      <td>${monthName(r.month)}</td>
      <td class="amt">${money(r.income)}</td>
      <td class="amt">${money(r.spent)}</td>
      <td class="amt">${money(r.saved)}</td>
      <td class="amt">${(r.rate * 100).toFixed(1)}%</td>
    </tr>`).join('');
  const biggest = biggestExpenses(state).map((x) => `<div class="txn-row">
      <div><strong>${esc(x.desc)}</strong><div class="muted">${x.date} · ${esc(categoryById(x.cat).name)}</div></div>
      <span class="amt">${money(x.amount)}</span>
    </div>`).join('');

  return `
  <h1>Reports — June to November 2026</h1>
  <p class="page-sub">Six months of Rivera household money. October and November come straight from the transaction lists; June to September are the same household's monthly summaries.</p>
  <section class="card">
    <h2>Income vs spending — six months</h2>
    ${historyBars(chartMonths)}
    <p class="summary-line">Best-saving month: <strong>${shortMonth(best.month)} (${(best.rate * 100).toFixed(1)}% saved)</strong>. Tightest month: <strong>${shortMonth(tight.month)} (${(tight.rate * 100).toFixed(1)}% saved)</strong>. Spending stayed inside income every month, and the household saved in each one.</p>
  </section>
  <section class="card">
    <h2>Month by month</h2>
    <table class="txn-table">
      <thead><tr><th>Month</th><th>Income</th><th>Spent</th><th>Saved</th><th>Savings rate</th></tr></thead>
      <tbody>${tableRows}</tbody>
    </table>
  </section>
  <section class="card">
    <h2>Biggest single expenses — October &amp; November</h2>
    ${biggest}
  </section>`;
}

// ---------------- Planner ----------------

export function plannerView(state, month) {
  const p = plannerSplit(state, month);
  const rows = [
    { name: 'Needs', actual: p.needs, target: p.income * 0.5, note: 'Housing, groceries, utilities, transport, health, kids, home' },
    { name: 'Wants', actual: p.wants, target: p.income * 0.3, note: 'Dining out, entertainment, subscriptions, clothing, everything else' },
    { name: 'Savings', actual: p.savings, target: p.income * 0.2, note: 'What is left after spending' },
  ];
  const bars = rows.map((r) => {
    const pctIncome = p.income > 0 ? (r.actual / p.income) * 100 : 0;
    const diff = r.actual - r.target;
    const tag = diff > 0.005
      ? `<span class="tag over">${money(diff)} over target</span>`
      : diff < -0.005
        ? `<span class="tag">${money(-diff)} under target</span>`
        : '<span class="tag">on target</span>';
    const barPct = r.target > 0 ? Math.min((r.actual / r.target) * 100, 100) : 0;
    return `<div class="plan-row">
      <div class="plan-head"><strong>${r.name}</strong><span>${money(r.actual)} · ${pctIncome.toFixed(1)}% of income · target ${money(r.target)}</span>${tag}</div>
      <div class="muted">${r.note}</div>
      <div class="bar-track plan-bar"><span class="bar-fill ${diff > 0.005 && r.name !== 'Savings' ? 'over' : ''}" style="width:${barPct}%"></span></div>
    </div>`;
  }).join('');

  const n = rows[0];
  const w = rows[1];
  const s = rows[2];
  const advice = n.actual > n.target
    ? `Needs run ${money(n.actual - n.target)} over the 50% target, but wants sit ${money(w.target - w.actual)} under theirs — so the household still saves ${money(s.actual - s.target)} more than the 20% target.`
    : `Needs stay ${money(n.target - n.actual)} inside the 50% target and savings beat the 20% target by ${money(s.actual - s.target)} — the plan has room to breathe.`;

  return `
  <h1>50/30/20 Planner — ${monthName(month)}</h1>
  <p class="page-sub">Needs, wants and savings against income of ${money(p.income)} for ${monthName(month)}.</p>
  <section class="card">${bars}</section>
  <section class="card"><p class="advice">${advice}</p></section>`;
}