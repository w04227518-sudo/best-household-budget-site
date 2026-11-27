// HomeLedger app shell: state in localStorage, hash routing, month
// navigation, and every control's behaviour. Views are rendered by views.js.
import { CATEGORIES, TARGETS, MONTHS, CURRENT_MONTH, money, monthLabel, seedTransactions, seedBills, seedGoals } from './data.js';
import { viewDashboard, viewTransactions, viewBudgets, viewBills, viewReports, viewPlanner } from './views.js';

const KEY = 'homeledger.v1';
const ROUTES = ['dashboard', 'transactions', 'budgets', 'bills', 'reports', 'planner'];

function seedState() {
  const billsPaid = { '2026-10': {}, '2026-11': {}, '2026-12': {} };
  for (const b of seedBills()) {
    billsPaid['2026-10'][b.id] = true;
    billsPaid['2026-11'][b.id] = true;
  }
  return {
    month: CURRENT_MONTH,
    txns: seedTransactions(),
    targets: { ...TARGETS },
    bills: seedBills(),
    billsPaid,
    goals: seedGoals(),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.txns) && s.targets && Array.isArray(s.bills) && Array.isArray(s.goals)) return s;
    }
  } catch (e) { /* fall through to seed */ }
  return seedState();
}

let state = loadState();
let filters = { cat: '', kind: 'all', q: '' };
let editingId = null;

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function route() {
  const h = (location.hash || '#/dashboard').replace(/^#\/?/, '');
  return ROUTES.includes(h) ? h : 'dashboard';
}

function render() {
  const r = route();
  document.querySelectorAll('.tabs a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === r);
  });
  document.getElementById('month-label').textContent = monthLabel(state.month);
  const view = document.getElementById('view');
  if (r === 'dashboard') view.innerHTML = viewDashboard(state);
  else if (r === 'transactions') view.innerHTML = viewTransactions(state, filters, editingId);
  else if (r === 'budgets') view.innerHTML = viewBudgets(state);
  else if (r === 'bills') view.innerHTML = viewBills(state);
  else if (r === 'reports') view.innerHTML = viewReports(state);
  else if (r === 'planner') view.innerHTML = viewPlanner(state);
}

function nextId() {
  return state.txns.reduce((m, t) => Math.max(m, t.id), 0) + 1;
}

function shiftMonth(dir) {
  const i = MONTHS.findIndex((m) => m.key === state.month);
  const j = Math.min(MONTHS.length - 1, Math.max(0, i + dir));
  if (MONTHS[j].key !== state.month) {
    state.month = MONTHS[j].key;
    editingId = null;
    save();
    render();
  }
}

document.getElementById('month-prev').addEventListener('click', () => shiftMonth(-1));
document.getElementById('month-next').addEventListener('click', () => shiftMonth(1));
document.getElementById('month-now').addEventListener('click', () => {
  state.month = CURRENT_MONTH;
  editingId = null;
  save();
  render();
});

document.getElementById('reset-data').addEventListener('click', () => {
  state = seedState();
  filters = { cat: '', kind: 'all', q: '' };
  editingId = null;
  save();
  render();
});

document.getElementById('view').addEventListener('click', (e) => {
  const t = e.target;
  const billBtn = t.closest('[data-bill]');
  if (billBtn) {
    const id = Number(billBtn.dataset.bill);
    const paid = state.billsPaid[state.month] || (state.billsPaid[state.month] = {});
    paid[id] = !paid[id];
    save();
    render();
    return;
  }
  const goalBtn = t.closest('[data-goal-add]');
  if (goalBtn) {
    const g = state.goals.find((x) => x.id === Number(goalBtn.dataset.goalAdd));
    if (g) {
      g.saved = Math.round((g.saved + Number(goalBtn.dataset.amt)) * 100) / 100;
      save();
      render();
    }
    return;
  }
  const customBtn = t.closest('[data-goal-custom]');
  if (customBtn) {
    const id = Number(customBtn.dataset.goalCustom);
    const input = document.getElementById(`goal-custom-${id}`);
    const amt = input ? Number(input.value) : NaN;
    if (amt > 0) {
      const g = state.goals.find((x) => x.id === id);
      g.saved = Math.round((g.saved + amt) * 100) / 100;
      save();
      render();
    }
    return;
  }
  const editBtn = t.closest('[data-edit]');
  if (editBtn) {
    editingId = Number(editBtn.dataset.edit);
    render();
    return;
  }
  const delBtn = t.closest('[data-delete]');
  if (delBtn) {
    state.txns = state.txns.filter((x) => x.id !== Number(delBtn.dataset.delete));
    save();
    render();
    return;
  }
  const saveBtn = t.closest('[data-save-edit]');
  if (saveBtn) {
    const id = Number(saveBtn.dataset.saveEdit);
    const txn = state.txns.find((x) => x.id === id);
    if (txn) {
      const date = document.getElementById('edit-date').value;
      const desc = document.getElementById('edit-desc').value.trim();
      const cat = document.getElementById('edit-cat').value;
      const amt = Number(document.getElementById('edit-amt').value);
      if (date && desc && amt >= 0) {
        txn.date = date; txn.desc = desc; txn.cat = cat; txn.amt = amt;
        save();
      }
    }
    editingId = null;
    render();
    return;
  }
  if (t.closest('[data-cancel-edit]')) {
    editingId = null;
    render();
  }
});

document.getElementById('view').addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'f-cat') { filters.cat = t.value; render(); }
  else if (t.id === 'f-kind') { filters.kind = t.value; render(); }
  else if (t.dataset.targetCat) {
    const v = Number(t.value);
    if (v >= 0) {
      state.targets[t.dataset.targetCat] = v;
      save();
      render();
    }
  }
});

document.getElementById('view').addEventListener('input', (e) => {
  if (e.target.id === 'f-q') {
    filters.q = e.target.value;
    // Re-render, but keep the search box focused with its text.
    const pos = e.target.selectionStart;
    render();
    const q = document.getElementById('f-q');
    if (q) { q.focus(); q.setSelectionRange(pos, pos); }
  }
});

document.getElementById('view').addEventListener('submit', (e) => {
  if (e.target.id === 'add-form') {
    e.preventDefault();
    const date = document.getElementById('a-date').value;
    const desc = document.getElementById('a-desc').value.trim();
    const cat = document.getElementById('a-cat').value;
    const kind = document.getElementById('a-kind').value;
    const amt = Number(document.getElementById('a-amt').value);
    if (!date || !desc || !(amt > 0)) return;
    state.txns.push({ id: nextId(), date, desc, cat, kind, amt, note: '' });
    save();
    render();
  }
});

window.addEventListener('hashchange', () => { editingId = null; render(); });

render();
