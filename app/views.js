// HomeLedger pages: one renderer per route, each returns the HTML for #view.
// Views read state and never keep any of their own.

import { CATEGORIES, categoryById, money, money0, monthLabel, txnsForMonth, monthTotals, spendByCategory } from './data.js';
import { donutChart, budgetBar } from './charts.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${SHORT_MONTHS[m - 1]} ${d}`;
};

const optionsFor = (selected = '') => CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.label}</option>`).join('');

const catBadge = (id) => {
  const c = categoryById(id);
  return `<span class="badge" style="--dot:${c.color}">${c.label}</span>`;
};

// A "left" / "over" pill for a category: spent against its monthly target.
const overUnder = (spent, target, wordy = false) => {
  if (spent > target) return `<span class="tag over">${money(spent - target)} over${wordy ? ' budget' : ''}</span>`;
  return `<span class="tag ok">${money(target - spent)} left</span>`;
};

// ---------- Dashboard ----------
export function viewDashboard(state) {
  const key = state.month;
  const tot = monthTotals(state, key);
  const byCat = spendByCategory(state, key);
  const slices = CATEGORIES
    .map((c) => ({ label: c.label, value: byCat[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const legend = slices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label}<b>${money(s.value)}</b></li>`).join('');
  const budgetRows = CATEGORIES.map((c) => {
    const spent = byCat[c.id] || 0;
    const target = state.budgets[c.id] || 0;
    if (!target && !spent) return '';
    const pct = target > 0 ? spent / target : 0;
    return `<li class="budget-row"><span class="br-name">${c.label}</span>${budgetBar(pct)}<span class="br-nums">${money(spent)} <span class="muted">of ${money(target)}</span></span>${overUnder(spent, target)}</li>`;
  }).join('');
  const paid = new Set(state.paidBills[key] || []);
  const firstName = monthLabel(key).split(' ')[0];
  const upcoming = state.bills.filter((b) => !paid.has(b.id)).slice(0, 3).map((b) => `<li><span>${esc(b.name)}</span><b>${money(b.amount)}</b><span class="muted">due ${firstName} ${b.day}</span></li>`).join('');
  const recent = txnsForMonth(state, key).slice(0, 5).map((x) => `<li><span class="tx-date">${shortDate(x.date)}</span><span class="tx-desc">${esc(x.desc)}</span>${catBadge(x.category)}<b class="${x.kind}">${x.kind === 'income' ? '+' : '−'}${money(x.amount)}</b></li>`).join('');
  const pctSaved = Math.round(tot.rate * 100);
  return `
  <section class="kpis">
    <div class="kpi"><span>Income</span><b class="income">${money(tot.income)}</b><small>${tot.count} transactions in ${monthLabel(key)}</small></div>
    <div class="kpi"><span>Spent</span><b>${money(tot.spent)}</b><small>across ${slices.length} categories</small></div>
    <div class="kpi"><span>Left to spend</span><b class="${tot.left < 0 ? 'over-txt' : ''}">${money(tot.left)}</b><small>${tot.left < 0 ? 'over budget this month' : 'of income not yet spent'}</small></div>
    <div class="kpi"><span>Savings rate</span><b>${pctSaved}%</b><small>${money(tot.left)} set aside this month</small></div>
  </section>
  <div class="grid-2">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(slices, money0(tot.spent))}<ul class="legend">${legend || '<li>Nothing spent yet this month.</li>'}</ul></div>
    </section>
    <section class="card">
      <h2>Budget vs actual</h2>
      <ul class="budget-list">${budgetRows}</ul>
      <p class="card-link"><a href="#/budgets">Edit all budgets →</a></p>
    </section>
  </div>
  <div class="grid-2">
    <section class="card">
      <h2>Bills coming up</h2>
      <ul class="plain-list">${upcoming || '<li>All bills for this month are paid.</li>'}</ul>
      <p class="card-link"><a href="#/bills">All bills &amp; goals →</a></p>
    </section>
    <section class="card">
      <h2>Recent transactions</h2>
      <ul class="plain-list tx-list">${recent || '<li>No transactions yet this month.</li>'}</ul>
      <p class="card-link"><a href="#/transactions">All transactions →</a></p>
    </section>
  </div>`;
}

// ---------- Transactions ----------
export function viewTransactions(state, filters, editing) {
  const key = state.month;
  const tot = monthTotals(state, key);
  let list = txnsForMonth(state, key);
  if (filters.category) list = list.filter((x) => x.category === filters.category);
  if (filters.kind) list = list.filter((x) => x.kind === filters.kind);
  if (filters.q) {
    const q = filters.q.toLowerCase();
    list = list.filter((x) => `${x.desc} ${x.note || ''}`.toLowerCase().includes(q));
  }
  const rows = list.map((x) => `<tr>
      <td>${shortDate(x.date)}</td>
      <td><b>${esc(x.desc)}</b>${x.note ? `<br><small class="muted">${esc(x.note)}</small>` : ''}</td>
      <td>${catBadge(x.category)}</td>
      <td class="num ${x.kind}">${x.kind === 'income' ? '+' : '−'}${money(x.amount)}</td>
      <td class="actions"><button type="button" data-action="edit-txn" data-id="${x.id}">Edit</button><button type="button" class="danger" data-action="delete-txn" data-id="${x.id}">Delete</button></td>
    </tr>`).join('');
  const e = editing || null;
  const formTitle = e ? 'Edit transaction' : 'Add a transaction';
  const formDate = e ? e.date : `${key}-26`;
  return `
  <section class="card">
    <h2>${formTitle}</h2>
    <form id="txn-form" class="txn-form" data-edit-id="${e ? e.id : ''}">
      <label>Date <input type="date" name="date" value="${formDate}" required></label>
      <label>Description <input type="text" name="desc" value="${e ? esc(e.desc) : ''}" placeholder="e.g. Green Mart weekly shop" required maxlength="80"></label>
      <label>Category <select name="category">${optionsFor(e ? e.category : 'groceries')}</select></label>
      <label>Type <select name="kind"><option value="expense"${!e || e.kind === 'expense' ? ' selected' : ''}>Expense</option><option value="income"${e && e.kind === 'income' ? ' selected' : ''}>Income</option></select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" value="${e ? e.amount : ''}" placeholder="0.00" required></label>
      <label>Note <input type="text" name="note" value="${e ? esc(e.note || '') : ''}" placeholder="Optional" maxlength="80"></label>
      <button class="primary" type="submit">${e ? 'Save changes' : 'Add transaction'}</button>
      ${e ? '<button type="button" data-action="cancel-edit">Cancel</button>' : ''}
    </form>
  </section>
  <section class="card">
    <div class="card-head"><h2>Transactions — ${monthLabel(key)}</h2><span class="muted">${list.length} shown · in ${money(tot.income)} · out ${money(tot.spent)}</span></div>
    <div class="filters">
      <label>Category <select id="f-category"><option value="">All categories</option>${optionsFor(filters.category)}</select></label>
      <label>Type <select id="f-kind"><option value="">Income &amp; expenses</option><option value="expense"${filters.kind === 'expense' ? ' selected' : ''}>Expenses only</option><option value="income"${filters.kind === 'income' ? ' selected' : ''}>Income only</option></select></label>
      <label>Search <input id="f-q" type="search" value="${esc(filters.q || '')}" placeholder="Search description or note"></label>
    </div>
    ${list.length ? `<div class="table-wrap"><table>
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table></div>` : '<p class="empty">No transactions match. Add one above, or clear the filters.</p>'}
  </section>`;
}

// ---------- Budgets ----------
export function viewBudgets(state) {
  const key = state.month;
  const byCat = spendByCategory(state, key);
  const totalTarget = CATEGORIES.reduce((s, c) => s + (state.budgets[c.id] || 0), 0);
  const totalSpent = CATEGORIES.reduce((s, c) => s + (byCat[c.id] || 0), 0);
  const cards = CATEGORIES.map((c) => {
    const spent = byCat[c.id] || 0;
    const target = state.budgets[c.id] || 0;
    const pct = target > 0 ? spent / target : 0;
    return `<article class="budget-card">
      <div class="bc-head"><span class="swatch" style="background:${c.color}"></span><h3>${c.label}</h3>${overUnder(spent, target, true)}</div>
      ${budgetBar(pct)}
      <div class="bc-nums"><b>${money(spent)}</b> spent of <b>${money(target)}</b> planned <span class="muted">(${Math.round(pct * 100)}%)</span></div>
      <label class="bc-edit">Monthly target $ <input type="number" min="0" step="5" value="${target}" data-action="budget-target" data-cat="${c.id}" aria-label="${c.label} monthly target"></label>
    </article>`;
  }).join('');
  const leftAll = totalTarget - totalSpent;
  return `
  <section class="card">
    <h2>Budgets — ${monthLabel(key)}</h2>
    <p class="lede">Set a monthly target for each category. Change a number and it saves at once; the bars show what you have spent against it.</p>
    <div class="kpis small">
      <div class="kpi"><span>Total planned</span><b>${money(totalTarget)}</b></div>
      <div class="kpi"><span>Total spent</span><b>${money(totalSpent)}</b></div>
      <div class="kpi"><span>Left in all budgets</span><b class="${leftAll < 0 ? 'over-txt' : ''}">${money(leftAll)}</b></div>
    </div>
    <div class="budget-grid">${cards}</div>
  </section>`;
}

// ---------- Bills & goals ----------
export function viewBills(state) {
  const key = state.month;
  const paid = new Set(state.paidBills[key] || []);
  const monthName = monthLabel(key).split(' ')[0];
  const rows = state.bills.map((b) => {
    const isPaid = paid.has(b.id);
    return `<tr>
      <td><b>${esc(b.name)}</b><br><small class="muted">${esc(b.note || '')} · ${catBadge(b.category)}</small></td>
      <td class="num">${money(b.amount)}</td>
      <td>${monthName} ${b.day}</td>
      <td><button type="button" class="${isPaid ? 'paid' : 'unpaid'}" data-action="toggle-bill" data-id="${b.id}">${isPaid ? '✓ Paid' : 'Mark paid'}</button></td>
    </tr>`;
  }).join('');
  const dueTotal = state.bills.reduce((s, b) => s + (paid.has(b.id) ? 0 : b.amount), 0);
  const goals = state.goals.map((g) => {
    const pct = Math.min(g.saved / g.target, 1);
    return `<article class="goal-card">
      <h3>${esc(g.name)}</h3>
      <p class="muted">${esc(g.note || '')}</p>
      ${budgetBar(pct)}
      <div class="bc-nums"><b>${money(g.saved)}</b> saved of <b>${money(g.target)}</b> <span class="muted">(${Math.round(pct * 100)}%)</span></div>
      <div class="goal-add">
        <button type="button" data-action="goal-add" data-id="${g.id}" data-amount="25">+ $25</button>
        <button type="button" data-action="goal-add" data-id="${g.id}" data-amount="50">+ $50</button>
        <button type="button" data-action="goal-add" data-id="${g.id}" data-amount="100">+ $100</button>
        <label>$ <input type="number" min="1" step="1" placeholder="Other" data-goal-input="${g.id}" aria-label="Custom amount for ${esc(g.name)}"></label>
        <button type="button" data-action="goal-add-custom" data-id="${g.id}">Add</button>
      </div>
    </article>`;
  }).join('');
  return `
  <section class="card">
    <div class="card-head"><h2>Recurring bills — ${monthLabel(key)}</h2><span class="muted">${money(dueTotal)} still to pay this month</span></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
    <p class="hint">Tap “Mark paid” when a bill is paid — it stays paid for this month only, and next month it comes due again.</p>
  </section>
  <section class="card">
    <h2>Savings goals</h2>
    <p class="lede">Money set aside on purpose. Add to a goal whenever there is money left over.</p>
    <div class="goal-grid">${goals}</div>
  </section>`;
}
