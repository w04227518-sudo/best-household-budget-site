// HomeLedger — the four pages, each rendered from the saved state.
// Every view is a function of state: same state, same page.

import {
  CATEGORIES, categoryOf, TARGET_TOTAL,
  monthLabel, monthTxns, monthTotals, spendByCategory,
  money, moneyWhole, pct,
} from './data.js';
import { donutSVG, barSVG } from './charts.js';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function overUnder(spent, target) {
  const diff = spent - target;
  if (diff > 0.005) return { text: '+' + money(diff) + ' over', tone: '#d95f43', cls: 'over' };
  if (diff < -0.005) return { text: money(-diff) + ' left', tone: '#20503c', cls: 'under' };
  return { text: 'on target', tone: '#20503c', cls: 'under' };
}

// --- Dashboard ---

export function dashboardView(state) {
  const key = state.month;
  const totals = monthTotals(state, key);
  const spent = spendByCategory(state, key);
  const slices = CATEGORIES.map((c) => ({
    name: c.name, color: c.color, amount: spent[c.id] || 0,
  })).filter((s) => s.amount > 0);

  const stats =
    '<section class="stats">' +
    statCard('Income', money(totals.income), 'money in') +
    statCard('Spent', money(totals.spent), totals.count + ' transactions') +
    statCard('Left to spend', money(totals.left), 'of ' + money(totals.income)) +
    statCard('Savings rate', pct(totals.rate), money(totals.left) + ' saved') +
    '</section>';

  const legend = slices
    .map((s) =>
      '<li><span class="dot" style="background:' + s.color + '"></span>' +
      esc(s.name) + '<b>' + money(s.amount) + '</b></li>')
    .join('');

  const bars = CATEGORIES.map((c) => {
    const paid = spent[c.id] || 0;
    const target = state.targets[c.id];
    const mark = overUnder(paid, target);
    return (
      '<li class="budget-row">' +
      '<span class="budget-name"><span class="dot" style="background:' + c.color + '"></span>' + esc(c.name) + '</span>' +
      '<span class="budget-figures">' + money(paid) + ' <i>of</i> ' + money(target) + '</span>' +
      barSVG(paid / target, mark.tone) +
      '<span class="tag ' + mark.cls + '">' + mark.text + '</span>' +
      '</li>'
    );
  }).join('');

  const paid = new Set(state.paid[key] || []);
  const upcoming = state.bills
    .filter((b) => !paid.has(b.id))
    .sort((a, b) => a.day - b.day)
    .slice(0, 4);
  const billsCard = upcoming.length
    ? '<ul class="mini-list">' + upcoming.map((b) =>
        '<li><span>' + esc(b.name) + '</span><b>' + money(b.amount) + '</b>' +
        '<i>due day ' + b.day + '</i></li>').join('') + '</ul>'
    : '<p class="empty-note">Every bill is paid for ' + esc(monthLabel(key)) + '.</p>';

  const recent = monthTxns(state, key).slice(0, 5);
  const recentCard = recent.length
    ? '<ul class="mini-list">' + recent.map((t) =>
        '<li><span>' + esc(t.desc) + '</span><b class="' + t.kind + '">' +
        (t.kind === 'income' ? '+' : '−') + money(t.amount) + '</b>' +
        '<i>' + esc(t.date) + '</i></li>').join('') + '</ul>'
    : '<p class="empty-note">Nothing recorded yet in ' + esc(monthLabel(key)) +
      ' — the month is planned, not spent.</p>';

  return (
    '<h1>' + esc(monthLabel(key)) + ' at a glance</h1>' +
    '<p class="lede">The Rivera household — Maya, Tom, Leo and Nina — keeping ' +
    esc(monthLabel(key).split(' ')[0]) + ' honest: what came in, what went out, and what is left.</p>' +
    stats +
    '<div class="duo">' +
    '<section class="card"><h2>Where the money went</h2>' +
    '<div class="donut-wrap">' + donutSVG(slices, totals.spent, money) +
    '<ul class="legend">' + legend + '</ul></div></section>' +
    '<section class="card"><h2>Budget vs actual</h2>' +
    '<p class="card-note">Targets total ' + money(TARGET_TOTAL) + ' a month.</p>' +
    '<ul class="budget-list">' + bars + '</ul></section>' +
    '</div>' +
    '<div class="duo">' +
    '<section class="card"><h2>Bills coming up</h2>' + billsCard +
    '<p><a class="link" href="#/bills">All bills &amp; goals &rarr;</a></p></section>' +
    '<section class="card"><h2>Recent transactions</h2>' + recentCard +
    '<p><a class="link" href="#/transactions">All transactions &rarr;</a></p></section>' +
    '</div>'
  );
}

function statCard(label, value, note) {
  return '<div class="stat"><span class="stat-label">' + label + '</span>' +
    '<strong class="stat-value">' + value + '</strong>' +
    '<span class="stat-note">' + note + '</span></div>';
}

// --- Transactions ---

export function transactionsView(state, filters) {
  const key = state.month;
  const all = monthTxns(state, key);
  const q = (filters.q || '').trim().toLowerCase();
  const shown = all.filter((t) => {
    if (filters.cat !== 'all' && t.cat !== filters.cat) return false;
    if (filters.kind !== 'all' && t.kind !== filters.kind) return false;
    if (q && !(t.desc.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q))) return false;
    return true;
  });
  let shownIn = 0;
  let shownOut = 0;
  for (const t of shown) {
    if (t.kind === 'income') shownIn += t.amount;
    else shownOut += t.amount;
  }

  const catOptions = ['<option value="all">All categories</option>'].concat(
    CATEGORIES.map((c) =>
      '<option value="' + c.id + '"' + (filters.cat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'),
  ).join('');

  const rows = shown.map((t) => {
    const cat = categoryOf(t.cat);
    return (
      '<tr>' +
      '<td class="col-date">' + esc(t.date) + '</td>' +
      '<td>' + esc(t.desc) + (t.note ? ' <span class="note">— ' + esc(t.note) + '</span>' : '') + '</td>' +
      '<td><span class="dot" style="background:' + cat.color + '"></span>' + esc(cat.name) + '</td>' +
      '<td class="num ' + t.kind + '">' + (t.kind === 'income' ? '+' : '−') + money(t.amount) + '</td>' +
      '<td class="col-actions">' +
      '<button type="button" data-action="edit-txn" data-id="' + t.id + '">Edit</button> ' +
      '<button type="button" data-action="delete-txn" data-id="' + t.id + '">Delete</button>' +
      '</td></tr>'
    );
  }).join('');

  const body = shown.length
    ? '<table class="txn-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>'
    : '<p class="empty-note">No transactions match these filters in ' + esc(monthLabel(key)) + '.</p>';

  const edit = filters.editing
    ? editForm(state, filters.editing)
    : addForm(key);

  return (
    '<h1>Transactions — ' + esc(monthLabel(key)) + '</h1>' +
    '<p class="lede">' + shown.length + ' shown &middot; in ' + money(shownIn) +
    ' &middot; out ' + money(shownOut) + '</p>' +
    '<section class="card filters">' +
    '<label>Category <select id="filter-cat">' + catOptions + '</select></label>' +
    '<label>Type <select id="filter-kind">' +
    '<option value="all"' + (filters.kind === 'all' ? ' selected' : '') + '>Income &amp; expenses</option>' +
    '<option value="income"' + (filters.kind === 'income' ? ' selected' : '') + '>Income only</option>' +
    '<option value="expense"' + (filters.kind === 'expense' ? ' selected' : '') + '>Expenses only</option>' +
    '</select></label>' +
    '<label>Search <input id="filter-q" type="search" placeholder="e.g. Green Mart" value="' + esc(filters.q || '') + '"></label>' +
    '</section>' +
    '<section class="card">' + edit + '</section>' +
    '<section class="card">' + body + '</section>'
  );
}

function txnFormFields(t) {
  const catOptions = CATEGORIES.map((c) =>
    '<option value="' + c.id + '"' + (t && t.cat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');
  return (
    '<label>Date <input name="date" type="date" required value="' + (t ? esc(t.date) : '2026-11-26') + '"></label>' +
    '<label>Description <input name="desc" type="text" required maxlength="80" placeholder="What was it?" value="' + (t ? esc(t.desc) : '') + '"></label>' +
    '<label>Category <select name="cat">' + catOptions + '</select></label>' +
    '<label>Type <select name="kind">' +
    '<option value="expense"' + (!t || t.kind === 'expense' ? ' selected' : '') + '>Expense</option>' +
    '<option value="income"' + (t && t.kind === 'income' ? ' selected' : '') + '>Income</option>' +
    '</select></label>' +
    '<label>Amount <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" value="' + (t ? t.amount : '') + '"></label>'
  );
}

function addForm() {
  return (
    '<h2>Add a transaction</h2>' +
    '<form id="add-form" class="txn-form">' + txnFormFields(null) +
    '<button type="submit">Add transaction</button></form>'
  );
}

function editForm(state, id) {
  const t = state.txns.find((x) => x.id === id);
  if (!t) return addForm();
  return (
    '<h2>Edit transaction</h2>' +
    '<form id="edit-form" class="txn-form" data-id="' + t.id + '">' + txnFormFields(t) +
    '<button type="submit">Save changes</button> ' +
    '<button type="button" data-action="cancel-edit">Cancel</button></form>'
  );
}

// --- Budgets ---

export function budgetsView(state) {
  const key = state.month;
  const spent = spendByCategory(state, key);
  const rows = CATEGORIES.map((c) => {
    const paid = spent[c.id] || 0;
    const target = state.targets[c.id];
    const mark = overUnder(paid, target);
    return (
      '<li class="budget-row wide">' +
      '<span class="budget-name"><span class="dot" style="background:' + c.color + '"></span>' + esc(c.name) + '</span>' +
      '<label class="target-edit">$<input type="number" min="0" step="1" value="' + target + '" ' +
      'data-action="edit-target" data-cat="' + c.id + '" aria-label="Monthly target for ' + esc(c.name) + '"></label>' +
      '<span class="budget-figures">' + money(paid) + ' <i>of</i> ' + money(target) + '</span>' +
      barSVG(paid / target, mark.tone) +
      '<span class="tag ' + mark.cls + '">' + mark.text + '</span>' +
      '</li>'
    );
  }).join('');

  const spentTotal = Object.values(spent).reduce((a, b) => a + b, 0);
  return (
    '<h1>Budgets — ' + esc(monthLabel(key)) + '</h1>' +
    '<p class="lede">Targets total ' + money(TARGET_TOTAL) + ' a month. Change a ' +
    'number and it saves straight away — the bars and the dashboard follow.</p>' +
    '<section class="card"><ul class="budget-list">' + rows + '</ul>' +
    '<p class="total-line">Spent so far: <b>' + money(spentTotal) + '</b> of ' +
    money(TARGET_TOTAL) + ' budgeted.</p></section>'
  );
}

// --- Bills & goals ---

export function billsView(state) {
  const key = state.month;
  const paid = new Set(state.paid[key] || []);
  const sorted = [...state.bills].sort((a, b) => a.day - b.day);
  const rows = sorted.map((b) => {
    const isPaid = paid.has(b.id);
    const cat = categoryOf(b.cat);
    return (
      '<li class="bill-row' + (isPaid ? ' is-paid' : '') + '">' +
      '<label class="bill-check"><input type="checkbox" data-action="toggle-bill" data-id="' + b.id + '"' +
      (isPaid ? ' checked' : '') + '> <span>' + (isPaid ? 'Paid' : 'Unpaid') + '</span></label>' +
      '<span class="bill-name">' + esc(b.name) +
      '<i>' + esc(cat.name) + ' · ' + esc(b.method) + '</i></span>' +
      '<span class="bill-day">Day ' + b.day + '</span>' +
      '<b class="bill-amount">' + money(b.amount) + '</b>' +
      '</li>'
    );
  }).join('');

  const dueTotal = sorted.reduce((a, b) => a + b.amount, 0);
  const paidTotal = sorted.filter((b) => paid.has(b.id)).reduce((a, b) => a + b.amount, 0);

  const goals = state.goals.map((g) => {
    const share = g.target > 0 ? g.saved / g.target : 0;
    return (
      '<li class="goal">' +
      '<div class="goal-head"><h3>' + esc(g.name) + '</h3>' +
      '<b>' + money(g.saved) + ' <i>of</i> ' + money(g.target) + '</b></div>' +
      '<p class="goal-note">' + esc(g.note) + ' — ' + pct(share) + ' there.</p>' +
      barSVG(share, '#20503c') +
      '<div class="goal-add">' +
      '<button type="button" data-action="add-funds" data-id="' + g.id + '" data-amount="25">+$25</button>' +
      '<button type="button" data-action="add-funds" data-id="' + g.id + '" data-amount="50">+$50</button>' +
      '<button type="button" data-action="add-funds" data-id="' + g.id + '" data-amount="100">+$100</button>' +
      '<label>$<input type="number" min="1" step="1" placeholder="Amount" ' +
      'data-action="custom-funds" data-id="' + g.id + '" aria-label="Custom amount for ' + esc(g.name) + '"></label>' +
      '</div></li>'
    );
  }).join('');

  return (
    '<h1>Bills &amp; goals — ' + esc(monthLabel(key)) + '</h1>' +
    '<p class="lede">' + money(paidTotal) + ' of ' + money(dueTotal) +
    ' in bills paid this month. Tick a bill when it leaves the account.</p>' +
    '<section class="card"><h2>Recurring bills</h2><ul class="bill-list">' + rows + '</ul></section>' +
    '<section class="card"><h2>Savings goals</h2><ul class="goal-list">' + goals + '</ul></section>'
  );
}