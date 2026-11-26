// HomeLedger app: routing, state and every control's behaviour.
// One job: wire the pages together. Data lives in data.js, pages in views.js.

import { loadState, saveState, resetState, monthLabel, shiftMonth } from './data.js';
import { viewDashboard, viewTransactions, viewBudgets, viewBills } from './views.js';

let state = loadState();
let filters = { category: '', kind: '', q: '' };
let editingId = null;

const $ = (sel) => document.querySelector(sel);
const viewEl = $('#view');

function render() {
  const hash = location.hash || '#/';
  const [path] = hash.split('?');
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === path));
  if (path === '#/transactions') {
    const editing = state.txns.find((x) => x.id === editingId) || null;
    viewEl.innerHTML = viewTransactions(state, filters, editing);
  } else if (path === '#/budgets') {
    viewEl.innerHTML = viewBudgets(state);
  } else if (path === '#/bills') {
    viewEl.innerHTML = viewBills(state);
  } else {
    viewEl.innerHTML = viewDashboard(state);
  }
  $('#month-label').textContent = monthLabel(state.month);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

// ---- month navigation: the middle button jumps back to the sample month ----
$('#month-prev').addEventListener('click', () => { state.month = shiftMonth(state.month, -1); editingId = null; rerender(); });
$('#month-next').addEventListener('click', () => { state.month = shiftMonth(state.month, 1); editingId = null; rerender(); });
$('#month-today').addEventListener('click', () => { state.month = '2026-11'; editingId = null; rerender(); });

// ---- reset to the sample household ----
$('#reset-data').addEventListener('click', () => {
  if (window.confirm('Reset everything back to the sample Rivera household data? Your changes will be lost.')) {
    state = resetState();
    filters = { category: '', kind: '', q: '' };
    editingId = null;
    rerender();
  }
});

// ---- every button inside the view, handled by delegation ----
viewEl.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = Number(btn.dataset.id);

  if (action === 'edit-txn') {
    editingId = id;
    render();
    document.querySelector('#txn-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'cancel-edit') {
    editingId = null;
    render();
  } else if (action === 'delete-txn') {
    const x = state.txns.find((t) => t.id === id);
    if (x && window.confirm(`Delete “${x.desc}”?`)) {
      state.txns = state.txns.filter((t) => t.id !== id);
      rerender();
    }
  } else if (action === 'toggle-bill') {
    const paid = new Set(state.paidBills[state.month] || []);
    const billId = btn.dataset.id;
    if (paid.has(billId)) paid.delete(billId); else paid.add(billId);
    state.paidBills[state.month] = [...paid];
    rerender();
  } else if (action === 'goal-add') {
    const g = state.goals.find((g) => g.id === btn.dataset.id);
    if (g) {
      g.saved += Number(btn.dataset.amount);
      rerender();
    }
  } else if (action === 'goal-add-custom') {
    const input = document.querySelector(`[data-goal-input="${btn.dataset.id}"]`);
    const amt = input ? Number(input.value) : 0;
    const g = state.goals.find((g) => g.id === btn.dataset.id);
    if (g && amt > 0) {
      g.saved += amt;
      rerender();
    } else if (input) {
      input.focus();
    }
  }
});

// ---- the add/edit transaction form ----
viewEl.addEventListener('submit', (ev) => {
  if (ev.target.id !== 'txn-form') return;
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const amount = Math.round(Number(fd.get('amount')) * 100) / 100;
  const desc = String(fd.get('desc')).trim();
  if (!amount || amount <= 0 || !desc) return;
  const rec = {
    date: String(fd.get('date')),
    desc,
    category: String(fd.get('category')),
    kind: String(fd.get('kind')),
    amount,
    note: String(fd.get('note') || '').trim(),
  };
  const editId = Number(ev.target.dataset.editId);
  if (editId) {
    const x = state.txns.find((t) => t.id === editId);
    if (x) Object.assign(x, rec);
    editingId = null;
  } else {
    rec.id = Math.max(0, ...state.txns.map((t) => t.id)) + 1;
    state.txns.push(rec);
    // Adding a transaction dated in another month takes you to that month.
    if (!rec.date.startsWith(state.month)) state.month = rec.date.slice(0, 7);
  }
  rerender();
});

// ---- filters and budget targets, handled by delegation ----
viewEl.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.id === 'f-category') {
    filters.category = el.value;
    render();
  } else if (el.id === 'f-kind') {
    filters.kind = el.value;
    render();
  } else if (el.dataset.action === 'budget-target') {
    state.budgets[el.dataset.cat] = Math.max(0, Math.round(Number(el.value) || 0));
    saveState(state);
    render();
  }
});

// The search box re-renders on every keystroke; keep the caret where it was.
viewEl.addEventListener('input', (ev) => {
  if (ev.target.id !== 'f-q') return;
  filters.q = ev.target.value;
  const pos = ev.target.selectionStart;
  render();
  const back = document.querySelector('#f-q');
  if (back) {
    back.focus();
    back.setSelectionRange(pos, pos);
  }
});

window.addEventListener('hashchange', () => { editingId = null; render(); });
render();
