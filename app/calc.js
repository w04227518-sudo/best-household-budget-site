// Pure calculations over the household state. Every number the site shows
// comes from here, so adding or removing a transaction updates everything.

import { BUDGET_TARGETS, CATEGORIES, HISTORY_SUMMARY, MONTH_NAMES, NEEDS_CATS, WANTS_CATS } from './data.js';

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

export function monthName(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + y;
}

export function shortMonth(monthKey) {
  return MONTH_NAMES[Number(monthKey.split('-')[1]) - 1].slice(0, 3);
}

export function daysInMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export function txnsOfMonth(state, monthKey) {
  return state.transactions.filter((t) => t.date.startsWith(monthKey));
}

export function monthTotals(state, monthKey) {
  const rows = txnsOfMonth(state, monthKey);
  let income = 0;
  let spent = 0;
  for (const t of rows) {
    if (t.kind === 'income') income += t.amount;
    else spent += t.amount;
  }
  const left = income - spent;
  const rate = income > 0 ? left / income : 0;
  return { income, spent, left, rate, count: rows.length, days: daysInMonth(monthKey), name: monthName(monthKey) };
}

export function spendByCategory(state, monthKey) {
  const spend = {};
  for (const c of CATEGORIES) spend[c.id] = 0;
  for (const t of txnsOfMonth(state, monthKey)) {
    if (t.kind === 'expense') spend[t.cat] += t.amount;
  }
  return spend;
}

// Categories at or over 90% of budget, plus the biggest single expense.
export function watchThis(state, monthKey) {
  const spend = spendByCategory(state, monthKey);
  const items = [];
  for (const c of CATEGORIES) {
    const target = state.budgets[c.id];
    const spent = spend[c.id];
    if (target > 0 && spent / target >= 0.9) {
      items.push({ name: c.name, pct: Math.round((spent / target) * 100), over: spent - target });
    }
  }
  items.sort((a, b) => b.pct - a.pct);
  let biggest = null;
  for (const t of txnsOfMonth(state, monthKey)) {
    if (t.kind === 'expense' && (!biggest || t.amount > biggest.amount)) biggest = t;
  }
  return { items, biggest };
}

// Needs attention: for each over-budget category, cover the overage from the
// under-budget categories with the most slack left, largest overage first.
// Each cover names the slack available BEFORE the take.
export function needsAttention(state, monthKey) {
  const spend = spendByCategory(state, monthKey);
  const over = [];
  const slack = [];
  for (const c of CATEGORIES) {
    const target = state.budgets[c.id];
    const diff = spend[c.id] - target;
    if (diff > 0.005) over.push({ id: c.id, name: c.name, over: diff });
    else if (target - spend[c.id] > 0.005) slack.push({ id: c.id, name: c.name, left: target - spend[c.id] });
  }
  over.sort((a, b) => b.over - a.over);
  const rows = [];
  for (const o of over) {
    let need = o.over;
    const covers = [];
    slack.sort((a, b) => b.left - a.left);
    for (const s of slack) {
      if (need <= 0.005) break;
      if (s.left <= 0.005) continue;
      const take = Math.min(s.left, need);
      covers.push({ from: s.name, take, slackBefore: s.left });
      s.left = Math.round((s.left - take) * 100) / 100;
      need = Math.round((need - take) * 100) / 100;
    }
    rows.push({ name: o.name, over: o.over, covers, uncovered: need });
  }
  return rows;
}

export function incomeRows(state, monthKey) {
  return txnsOfMonth(state, monthKey)
    .filter((t) => t.kind === 'income')
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1));
}

// 50/30/20 split for the shown month.
export function plannerSplit(state, monthKey) {
  const spend = spendByCategory(state, monthKey);
  const totals = monthTotals(state, monthKey);
  let needs = 0;
  let wants = 0;
  for (const id of NEEDS_CATS) needs += spend[id];
  for (const id of WANTS_CATS) wants += spend[id];
  return { income: totals.income, needs, wants, savings: totals.left };
}

// Six-month history: October and November from the transaction lists,
// June–September from the stored monthly summaries.
export function historyRows(state) {
  const rows = HISTORY_SUMMARY.map((h) => ({
    month: h.month, income: h.income, spent: h.spent,
    saved: h.income - h.spent, rate: (h.income - h.spent) / h.income,
  }));
  for (const m of ['2026-10', '2026-11']) {
    const t = monthTotals(state, m);
    rows.push({ month: m, income: t.income, spent: t.spent, saved: t.left, rate: t.rate });
  }
  rows.sort((a, b) => (a.month < b.month ? -1 : 1));
  return rows;
}

// Five biggest single expenses across October and November.
export function biggestExpenses(state) {
  const rows = state.transactions.filter(
    (t) => t.kind === 'expense' && (t.date.startsWith('2026-10') || t.date.startsWith('2026-11')),
  );
  rows.sort((a, b) => b.amount - a.amount || (a.date < b.date ? 1 : -1));
  return rows.slice(0, 5);
}
