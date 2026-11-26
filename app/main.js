// HomeLedger — wiring: routes, month switching, and every control.
// One render from state; every change saves state and renders again.

import {
  CURRENT_MONTH, loadState, saveState, resetState, nextTxnId,
  monthLabel, shiftMonth, money,
} from './data.js';
import {
  dashboardView, transactionsView, budgetsView, billsView,
} from './views.js';

const state = loadState();
const filters = { cat: 'all', kind: 'all', q: '', editing: null };

const viewEl = document.getElementById('view');
const monthEl = document.getElementById('month-label');
const navEl = document.getElementById('main-nav');

const ROUTES = {
  '/dashboard': { view: dashboardView, label: 'Dashboard' },
  '/transactions': { view: transactionsView, label: 'Transactions' },
  '/budgets': { view: budgetsView, label: 'Budgets' },
  '/bills': { view: billsView, label: 'Bills & Goals' },
};

function route() {
  const hash = location.hash.replace(/^#/, '') || '/dashboard';
  return ROUTES[hash] ? hash : '/dashboard';
}

function render() {
  const hash = route();
  monthEl.textContent = monthLabel(state.month);
  navEl.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + hash);
  });
  const page = ROUTES[hash];
  viewEl.innerHTML =
    hash === '/transactions'
      ? page.view(state, filters)
      : page.view(state);
  document.title = 'HomeLedger — ' + page.label;
}

// --- Month switching ---

function setMonth(key) {
  state.month = key;
  saveState(state);
  render();
}

// --- Transactions ---

function readTxnForm(form) {
  const data = new FormData(form);
  const amount = Number(data.get('amount'));
  const date = String(data.get('date') || '');
  const desc = String(data.get('desc') || '').trim();
  if (!date || !desc || !(amount > 0)) return null;
  return {
    date,
    desc: desc.slice(0, 80),
    cat: String(data.get('cat') || 'misc'),
    kind: data.get('kind') === 'income' ? 'income' : 'expense',
    amount: Math.round(amount * 100) / 100,
  };
}

// --- Events (delegated, so re-renders never drop a handler) ---

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'prev-month') setMonth(shiftMonth(state.month, -1));
  if (action === 'next-month') setMonth(shiftMonth(state.month, 1));
  if (action === 'this-month') setMonth(CURRENT_MONTH);
  if (action === 'reset-data') {
    const fresh = resetState();
    Object.assign(state, fresh);
    filters.editing = null;
    render();
  }
  if (action === 'edit-txn') {
    filters.editing = Number(el.dataset.id);
    render();
  }
  if (action === 'cancel-edit') {
    filters.editing = null;
    render();
  }
  if (action === 'delete-txn') {
    const id = Number(el.dataset.id);
    state.txns = state.txns.filter((t) => t.id !== id);
    saveState(state);
    render();
  }
  if (action === 'add-funds') {
    const goal = state.goals.find((g) => g.id === el.dataset.id);
    if (goal) {
      goal.saved = Math.round((goal.saved + Number(el.dataset.amount)) * 100) / 100;
      saveState(state);
      render();
    }
  }
});

document.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.id === 'filter-cat') {
    filters.cat = el.value;
    render();
  }
  if (el.id === 'filter-kind') {
    filters.kind = el.value;
    render();
  }
  if (el.id === 'filter-q') {
    filters.q = el.value;
    render();
  }
  if (el.dataset.action === 'edit-target') {
    const value = Number(el.value);
    if (value >= 0 && Number.isFinite(value)) {
      state.targets[el.dataset.cat] = Math.round(value);
      saveState(state);
      render();
    }
  }
  if (el.dataset.action === 'toggle-bill') {
    const list = new Set(state.paid[state.month] || []);
    if (el.checked) list.add(el.dataset.id);
    else list.delete(el.dataset.id);
    state.paid[state.month] = [...list];
    saveState(state);
    render();
  }
  if (el.dataset.action === 'custom-funds') {
    const value = Number(el.value);
    const goal = state.goals.find((g) => g.id === el.dataset.id);
    if (goal && value > 0 && Number.isFinite(value)) {
      goal.saved = Math.round((goal.saved + value) * 100) / 100;
      saveState(state);
    }
    render();
  }
});

document.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const form = ev.target;
  const fields = readTxnForm(form);
  if (!fields) return;
  if (form.id === 'add-form') {
    state.txns.push({ id: nextTxnId(state), ...fields, note: '' });
    saveState(state);
    render();
  }
  if (form.id === 'edit-form') {
    const id = Number(form.dataset.id);
    const txn = state.txns.find((t) => t.id === id);
    if (txn) Object.assign(txn, fields);
    filters.editing = null;
    saveState(state);
    render();
  }
});

window.addEventListener('hashchange', render);

render();

// A small handle for automated checks; the page itself never uses it.
window.__homeledger = { state, money };
