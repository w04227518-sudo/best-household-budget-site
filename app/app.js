// HomeLedger app: state, routing and every control on the site.
// State lives in localStorage under homeledger.v1; every change re-renders
// the current page, so all figures stay in step with the data.

import { BILLS, BUDGET_TARGETS, CATEGORIES, CURRENT_MONTH, GOALS, MONTHS, SAMPLE_TRANSACTIONS, categoryByName } from './data.js';
import { budgetsView, billsView, dashboardView, plannerView, reportsView, transactionsView } from './views.js';
import { monthName } from './calc.js';

const STORE_KEY = 'homeledger.v1';

const ROUTES = {
  dashboard: dashboardView,
  transactions: transactionsView,
  budgets: budgetsView,
  bills: billsView,
  reports: reportsView,
  planner: plannerView,
};

const NAV = [
  ['dashboard', 'Dashboard'],
  ['transactions', 'Transactions'],
  ['budgets', 'Budgets'],
  ['bills', 'Bills & Goals'],
  ['reports', 'Reports'],
  ['planner', 'Planner'],
];

function freshState() {
  const transactions = SAMPLE_TRANSACTIONS.map((row, i) => ({
    id: 'tx' + (i + 1),
    date: row[0],
    desc: row[1],
    cat: categoryByName(row[2]).id,
    kind: row[3],
    amount: row[4],
    note: row[5] || '',
  }));
  const paid = {};
  for (const m of MONTHS) {
    paid[m] = {};
    for (const b of BILLS) paid[m][b.id] = m !== '2026-12';
  }
  return {
    month: CURRENT_MONTH,
    transactions,
    budgets: { ...BUDGET_TARGETS },
    paid,
    goals: GOALS.map((g) => ({ ...g })),
    nextId: transactions.length + 1,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return freshState();
    const s = JSON.parse(raw);
    if (!s || !Array.isArray(s.transactions) || !s.budgets) return freshState();
    return s;
  } catch (e) {
    return freshState();
  }
}

let state = loadState();
function save() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

// Transient UI state (not persisted): transaction filters, the row being edited,
// and the income row that just appeared (it alone plays the fade-in).
const ui = { filters: { cat: 'all', kind: 'all', q: '' }, editingId: null, flashId: null };

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  return ROUTES[hash] ? hash : 'dashboard';
}

function stepMonth(dir) {
  const i = MONTHS.indexOf(state.month);
  const next = MONTHS[Math.min(Math.max(i + dir, 0), MONTHS.length - 1)];
  if (next !== state.month) {
    state.month = next;
    save();
  }
}

function render() {
  const route = currentRoute();
  const month = state.month;
  const nav = NAV.map(([key, label]) =>
    `<a href="#/${key}" class="${key === route ? 'active' : ''}">${label}</a>`).join('');
  const prevDisabled = MONTHS.indexOf(month) === 0 ? 'disabled' : '';
  const nextDisabled = MONTHS.indexOf(month) === MONTHS.length - 1 ? 'disabled' : '';
  document.getElementById('month-nav').innerHTML = `
    <button data-action="month-step" data-dir="-1" ${prevDisabled} aria-label="Previous month">‹</button>
    <span class="month-label">${monthName(month)}</span>
    <button data-action="month-step" data-dir="1" ${nextDisabled} aria-label="Next month">›</button>
    <button class="btn-ghost" data-action="this-month">This month</button>`;
  document.getElementById('main-nav').innerHTML = nav;
  const view = ROUTES[route];
  document.getElementById('page').innerHTML = view(state, month, ui);
  wirePageForms();
}

function wirePageForms() {
  const incomeForm = document.getElementById('income-form');
  if (incomeForm) {
    incomeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const desc = incomeForm.desc.value.trim();
      const amount = parseFloat(incomeForm.amount.value);
      if (!desc || !(amount > 0)) return;
      addIncome(desc, amount);
    });
  }
  const txnForm = document.getElementById('txn-form');
  if (txnForm) {
    txnForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = parseFloat(txnForm.amount.value);
      const desc = txnForm.desc.value.trim();
      if (!desc || !(amount > 0)) return;
      state.transactions.push({
        id: 'tx' + state.nextId++,
        date: txnForm.date.value,
        desc,
        cat: txnForm.cat.value,
        kind: txnForm.kind.value,
        amount: Math.round(amount * 100) / 100,
        note: '',
      });
      save();
      render();
    });
  }
  for (const form of document.querySelectorAll('.goal-form')) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const amount = parseFloat(input.value);
      if (!(amount > 0)) return;
      addGoalFunds(form.dataset.goal, amount);
    });
  }
  const catFilter = document.getElementById('filter-cat');
  if (catFilter) {
    catFilter.addEventListener('change', () => { ui.filters.cat = catFilter.value; render(); });
    document.getElementById('filter-kind').addEventListener('change', (e) => { ui.filters.kind = e.target.value; render(); });
    const q = document.getElementById('filter-q');
    q.addEventListener('input', () => {
      ui.filters.q = q.value;
      refreshTxnList();
    });
  }
}

// Re-render only the transaction table and summary, so the search box keeps focus.
function refreshTxnList() {
  const page = document.getElementById('page');
  const fresh = transactionsView(state, state.month, ui);
  const tmp = document.createElement('div');
  tmp.innerHTML = fresh;
  const newSummary = tmp.querySelector('#txn-summary');
  const newList = tmp.querySelector('#txn-list');
  if (newSummary) page.querySelector('#txn-summary').replaceWith(newSummary);
  if (newList) page.querySelector('#txn-list').replaceWith(newList);
}

function addIncome(desc, amount) {
  const id = 'tx' + state.nextId++;
  state.transactions.push({
    id,
    date: state.month + '-01',
    desc,
    cat: 'everything',
    kind: 'income',
    amount: Math.round(amount * 100) / 100,
    note: '',
  });
  save();
  ui.flashId = id;
  render();
  setTimeout(() => { ui.flashId = null; }, 400);
}

function addGoalFunds(goalId, amount) {
  const g = state.goals.find((x) => x.id === goalId);
  if (!g) return;
  g.saved = Math.round((g.saved + amount) * 100) / 100;
  save();
  render();
}

function removeTransaction(id) {
  const row = document.querySelector(`[data-txn="${id}"]`);
  const done = () => {
    state.transactions = state.transactions.filter((t) => t.id !== id);
    save();
    render();
  };
  if (row) {
    row.classList.add('fade-out');
    setTimeout(done, 180);
  } else {
    done();
  }
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'month-step') {
    stepMonth(Number(el.dataset.dir));
    render();
  } else if (action === 'this-month') {
    state.month = CURRENT_MONTH;
    save();
    render();
  } else if (action === 'reset-data') {
    state = freshState();
    ui.filters = { cat: 'all', kind: 'all', q: '' };
    ui.editingId = null;
    save();
    render();
  } else if (action === 'income-remove') {
    removeTransaction(el.dataset.id);
  } else if (action === 'txn-delete') {
    state.transactions = state.transactions.filter((t) => t.id !== el.dataset.id);
    save();
    render();
  } else if (action === 'txn-edit') {
    ui.editingId = el.dataset.id;
    render();
  } else if (action === 'txn-cancel') {
    ui.editingId = null;
    render();
  } else if (action === 'txn-save') {
    const id = el.dataset.id;
    const t = state.transactions.find((x) => x.id === id);
    if (t) {
      const date = document.getElementById('edit-date').value;
      const desc = document.getElementById('edit-desc').value.trim();
      const amount = parseFloat(document.getElementById('edit-amount').value);
      if (date && desc && amount > 0) {
        t.date = date;
        t.desc = desc;
        t.cat = document.getElementById('edit-cat').value;
        t.kind = document.getElementById('edit-kind').value;
        t.amount = Math.round(amount * 100) / 100;
        save();
      }
    }
    ui.editingId = null;
    render();
  } else if (action === 'goal-add') {
    addGoalFunds(el.dataset.id, parseFloat(el.dataset.amount));
  }
});

document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  if (el.dataset.action === 'bill-toggle') {
    const monthPaid = state.paid[state.month] || (state.paid[state.month] = {});
    monthPaid[el.dataset.id] = el.checked;
    save();
    render();
  } else if (el.dataset.action === 'budget-target') {
    const value = parseFloat(el.value);
    if (value >= 0) {
      state.budgets[el.dataset.cat] = Math.round(value * 100) / 100;
      save();
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
