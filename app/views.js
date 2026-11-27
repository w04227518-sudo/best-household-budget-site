// Page renderers. Each view is a pure function of the state: it returns an
// HTML string, and every number in it is computed from the state here.
import { CATEGORIES, TARGETS, HISTORY, NEEDS_CATS, WANTS_CATS, money, monthLabel, nextMonthKey } from './data.js';
import { donutSVG, historyBarsSVG } from './charts.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function round2(n) { return Math.round(n * 100) / 100; }

export function monthTxns(state, key) {
  return state.txns.filter((t) => t.date.startsWith(key));
}

export function monthTotals(state, key) {
  let income = 0, spent = 0;
  for (const t of monthTxns(state, key)) {
    if (t.kind === 'income') income += t.amt; else spent += t.amt;
  }
  return { income: round2(income), spent: round2(spent), count: monthTxns(state, key).length };
}

export function byCategory(state, key) {
  const out = {};
  for (const c of CATEGORIES) out[c.name] = 0;
  for (const t of monthTxns(state, key)) {
    if (t.kind === 'expense') out[t.cat] = round2((out[t.cat] || 0) + t.amt);
  }
  return out;
}

function catColor(name) {
  const c = CATEGORIES.find((x) => x.name === name);
  return c ? c.color : '#8a8f98';
}

function biggestExpense(state, key) {
  let best = null;
  for (const t of monthTxns(state, key)) {
    if (t.kind === 'expense' && (!best || t.amt > best.amt)) best = t;
  }
  return best;
}

// "Watch this": categories over their budget, worst first, with percent and
// dollars over; when nothing is over, the single category closest to its
// limit. Plus the biggest single expense with its date.
export function watchText(state, key) {
  const spent = byCategory(state, key);
  const over = CATEGORIES
    .filter((c) => (spent[c.name] || 0) > TARGETS[c.name])
    .map((c) => ({
      name: c.name,
      pct: Math.round(((spent[c.name] || 0) / TARGETS[c.name]) * 100),
      over: round2((spent[c.name] || 0) - TARGETS[c.name]),
    }))
    .sort((a, b) => b.pct - a.pct);
  let watch;
  if (over.length) {
    watch = over.map((o) => `${o.name} is ${o.pct}% of its budget (${money(o.over)} over)`).join('; ');
  } else {
    let best = null;
    for (const c of CATEGORIES) {
      const s = spent[c.name] || 0;
      const pct = TARGETS[c.name] ? s / TARGETS[c.name] : 0;
      if (!best || pct > best.pct) best = { name: c.name, pct, left: round2(TARGETS[c.name] - s) };
    }
    watch = best && best.pct > 0
      ? `${best.name} is closest to its budget at ${Math.round(best.pct * 100)}% (${money(best.left)} left)`
      : 'Nothing is close to its budget yet';
  }
  const big = biggestExpense(state, key);
  const bigText = big
    ? `Biggest single expense: ${big.desc}, ${money(big.amt)} on ${big.date}.`
    : 'No expenses recorded yet.';
  return { watch, bigText };
}

function budgetRowsHTML(state, key, editable) {
  const spent = byCategory(state, key);
  return CATEGORIES.map((c) => {
    const s = spent[c.name] || 0;
    const t = state.targets[c.name];
    const pct = t ? Math.min(100, (s / t) * 100) : 0;
    const isOver = s > t;
    const tag = isOver
      ? `<span class="tag over">+${money(s - t)} over</span>`
      : (s === t
        ? `<span class="tag left">on target</span>`
        : `<span class="tag left">${money(t - s)} left</span>`);
    const targetCell = editable
      ? `<input type="number" min="0" step="1" value="${t}" data-target-cat="${esc(c.name)}" aria-label="${esc(c.name)} target" style="width:84px">`
      : money(t);
    return `<div class="bbar-row">
      <span class="nm"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</span>
      <span class="amt">${money(s)} of ${targetCell}</span>
      <span class="bbar-track"><span class="bbar-fill${isOver ? ' over' : ''}" style="display:block;width:${pct.toFixed(1)}%"></span></span>
      ${tag}
    </div>`;
  }).join('');
}

// ---------- Dashboard ----------

export function viewDashboard(state) {
  const key = state.month;
  const { income, spent, count } = monthTotals(state, key);
  const left = round2(income - spent);
  const rate = income > 0 ? Math.round((left / income) * 100) : 0;
  const spentByCat = byCategory(state, key);
  const slices = CATEGORIES.map((c) => ({ name: c.name, color: c.color, value: spentByCat[c.name] || 0 }));
  const { watch, bigText } = watchText(state, key);

  // Due next: the next unpaid bills this month; if the month is all paid,
  // show the first three bills of the next month instead.
  const paid = state.billsPaid[key] || {};
  const unpaid = state.bills.filter((b) => !paid[b.id]).sort((a, b) => a.day - b.day);
  let dueHTML;
  if (unpaid.length) {
    dueHTML = `<ul class="plain-list">${unpaid.slice(0, 3).map((b) =>
      `<li><span>${esc(b.name)}<span class="sub">Due day ${b.day} · ${esc(b.method)}</span></span><strong>${money(b.amt)}</strong></li>`).join('')}</ul>`;
  } else {
    const nk = nextMonthKey(key);
    const first3 = state.bills.slice(0, 3);
    dueHTML = `<p>${esc(monthLabel(key))} is all paid — here is ${nk ? esc(monthLabel(nk)) : 'next month'}:</p>
      <ul class="plain-list">${first3.map((b) =>
        `<li><span>${esc(b.name)}<span class="sub">Due day ${b.day} · ${esc(b.method)}</span></span><strong>${money(b.amt)}</strong></li>`).join('')}</ul>`;
  }

  const recent = [...monthTxns(state, key)]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id))
    .slice(0, 5);
  const recentHTML = recent.length
    ? `<ul class="plain-list">${recent.map((t) =>
      `<li><span>${esc(t.desc)}<span class="sub">${t.date} · ${esc(t.cat)}</span></span><strong class="${t.kind === 'income' ? 'amt-pos' : 'amt-neg'}">${t.kind === 'income' ? '+' : '−'}${money(t.amt)}</strong></li>`).join('')}</ul>`
    : `<p class="empty">No transactions yet this month.</p>`;

  return `
  <h1>${esc(monthLabel(key))} at a glance</h1>
  <p class="lede">The Rivera household — Maya, Tom, Leo and Nina — keeping ${esc(monthLabel(key))} honest: what came in, what went out, and what is left.</p>
  <div class="stats">
    <div class="stat"><div class="k">Income</div><div class="v">${money(income)}</div><div class="s">money in</div></div>
    <div class="stat"><div class="k">Spent</div><div class="v">${money(spent)}</div><div class="s">${count} transactions</div></div>
    <div class="stat"><div class="k">Left to spend</div><div class="v">${money(left)}</div><div class="s">of ${money(income)}</div></div>
    <div class="stat"><div class="k">Savings rate</div><div class="v">${rate}%</div><div class="s">${money(left)} saved</div></div>
  </div>
  <div class="watch" role="note"><strong>Watch this:</strong> ${esc(watch)}. ${esc(bigText)}</div>
  <div class="cols">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">
        ${donutSVG(slices, spent, money)}
        <ul class="legend">${slices.map((s) =>
          `<li><span class="dot" style="background:${s.color}"></span>${esc(s.name)}<span class="amt">${money(s.value)}</span></li>`).join('')}</ul>
      </div>
    </section>
    <section class="card">
      <h2>Budget vs actual</h2>
      <p class="lede" style="margin-bottom:8px">Targets total ${money(Object.values(state.targets).reduce((a, b) => a + b, 0))} a month.</p>
      ${budgetRowsHTML(state, key, false)}
    </section>
  </div>
  <div class="cols-even">
    <section class="card">
      <h2>Due next</h2>
      ${dueHTML}
    </section>
    <section class="card">
      <h2>Recent transactions</h2>
      ${recentHTML}
      <p style="margin:10px 0 0"><a href="#/transactions">See all transactions →</a></p>
    </section>
  </div>`;
}

// ---------- Transactions ----------

export function viewTransactions(state, filters, editingId) {
  const key = state.month;
  let rows = [...monthTxns(state, key)].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
  if (filters.cat) rows = rows.filter((t) => t.cat === filters.cat);
  if (filters.kind !== 'all') rows = rows.filter((t) => t.kind === filters.kind);
  if (filters.q) {
    const q = filters.q.toLowerCase();
    rows = rows.filter((t) => (t.desc + ' ' + t.cat + ' ' + (t.note || '')).toLowerCase().includes(q));
  }
  let tin = 0, tout = 0;
  for (const t of rows) { if (t.kind === 'income') tin += t.amt; else tout += t.amt; }

  const today = new Date();
  const dflt = key === `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
    ? today.toISOString().slice(0, 10) : `${key}-01`;

  const body = rows.length ? rows.map((t) => {
    if (t.id === editingId) {
      return `<tr>
        <td><input type="date" id="edit-date" value="${t.date}"></td>
        <td><input type="text" id="edit-desc" value="${esc(t.desc)}" style="width:100%"></td>
        <td><select id="edit-cat">${CATEGORIES.map((c) => `<option${c.name === t.cat ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></td>
        <td class="num"><input type="number" id="edit-amt" min="0" step="0.01" value="${t.amt}" style="width:96px"></td>
        <td><button type="button" class="btn btn-small" data-save-edit="${t.id}">Save</button> <button type="button" class="btn-ghost btn-small" data-cancel-edit>Cancel</button></td>
      </tr>`;
    }
    return `<tr>
      <td>${t.date}</td>
      <td>${esc(t.desc)}${t.note ? `<br><span style="font-size:12px;color:#5c6b60">${esc(t.note)}</span>` : ''}</td>
      <td><span class="cat-chip"><span class="dot" style="background:${catColor(t.cat)}"></span>${esc(t.cat)}</span></td>
      <td class="num ${t.kind === 'income' ? 'amt-pos' : 'amt-neg'}">${t.kind === 'income' ? '+' : '−'}${money(t.amt)}</td>
      <td><button type="button" class="btn-ghost btn-small" data-edit="${t.id}">Edit</button> <button type="button" class="btn-ghost btn-small" data-delete="${t.id}">Delete</button></td>
    </tr>`;
  }).join('') : `<tr><td colspan="5" class="empty">No transactions match — try clearing the filters, or add one above.</td></tr>`;

  return `
  <h1>Transactions — ${esc(monthLabel(key))}</h1>
  <p class="lede">${rows.length} shown · in ${money(tin)} · out ${money(tout)}</p>
  <section class="card">
    <div class="filter-row">
      <div><label for="f-cat">Category</label>
        <select id="f-cat"><option value="">All categories</option>${CATEGORIES.map((c) => `<option${filters.cat === c.name ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
      <div><label for="f-kind">Type</label>
        <select id="f-kind">
          <option value="all"${filters.kind === 'all' ? ' selected' : ''}>Income &amp; expenses</option>
          <option value="income"${filters.kind === 'income' ? ' selected' : ''}>Income only</option>
          <option value="expense"${filters.kind === 'expense' ? ' selected' : ''}>Expenses only</option>
        </select></div>
      <div><label for="f-q">Search</label>
        <input type="search" id="f-q" placeholder="e.g. Green Mart" value="${esc(filters.q)}"></div>
    </div>
  </section>
  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-form" class="form-grid">
      <div><label for="a-date">Date</label><input type="date" id="a-date" value="${dflt}" required></div>
      <div><label for="a-desc">Description</label><input type="text" id="a-desc" placeholder="What was it?" required></div>
      <div><label for="a-cat">Category</label><select id="a-cat">${CATEGORIES.map((c) => `<option>${esc(c.name)}</option>`).join('')}</select></div>
      <div><label for="a-kind">Type</label><select id="a-kind"><option value="expense">Expense</option><option value="income">Income</option></select></div>
      <div><label for="a-amt">Amount</label><input type="number" id="a-amt" min="0" step="0.01" placeholder="0.00" required></div>
      <div><button type="submit" class="btn">Add transaction</button></div>
    </form>
  </section>
  <section class="card">
    <table>
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${body}</tbody>
    </table>
  </section>`;
}

// ---------- Budgets ----------

export function viewBudgets(state) {
  const key = state.month;
  const total = Object.values(state.targets).reduce((a, b) => a + b, 0);
  return `
  <h1>Budgets — ${esc(monthLabel(key))}</h1>
  <p class="lede">Monthly targets for each category. Change a target and it saves at once — the dashboard and planner update with it.</p>
  <section class="card">
    <h2>Monthly targets</h2>
    <p class="lede" style="margin-bottom:8px">Targets total ${money(total)} a month.</p>
    ${budgetRowsHTML(state, key, true)}
  </section>
  <a class="link-card" href="#/planner">Open the 50/30/20 planner →</a>`;
}

// ---------- Bills & Goals ----------

export function viewBills(state) {
  const key = state.month;
  const paid = state.billsPaid[key] || {};
  let paidSum = 0, total = 0;
  for (const b of state.bills) {
    total += b.amt;
    if (paid[b.id]) paidSum += b.amt;
  }
  const billsHTML = state.bills.map((b) => {
    const isPaid = !!paid[b.id];
    return `<div class="bill-row">
      <button type="button" class="paid-toggle${isPaid ? ' on' : ''}" data-bill="${b.id}" aria-pressed="${isPaid}">${isPaid ? '✓ Paid' : 'Mark paid'}</button>
      <span>${esc(b.name)}<span class="sub">${esc(b.cat)} · ${esc(b.method)}</span></span>
      <span class="day">Day ${b.day}</span>
      <strong style="text-align:right">${money(b.amt)}</strong>
    </div>`;
  }).join('');

  const goalsHTML = state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    return `<div class="goal">
      <div class="goal-head"><strong>${esc(g.name)}</strong><span><strong>${money(g.saved)}</strong> of ${money(g.target)}</span></div>
      <p class="goal-note">${esc(g.note)} — ${pct}% there.</p>
      <div class="goal-bar"><i style="width:${Math.min(100, pct)}%"></i></div>
      <div class="goal-add">
        <button type="button" class="btn-add" data-goal-add="${g.id}" data-amt="25">+$25</button>
        <button type="button" class="btn-add" data-goal-add="${g.id}" data-amt="50">+$50</button>
        <button type="button" class="btn-add" data-goal-add="${g.id}" data-amt="100">+$100</button>
        <span>$ <input type="number" id="goal-custom-${g.id}" min="0" step="1" placeholder="Amount" aria-label="Custom amount for ${esc(g.name)}"></span>
        <button type="button" class="btn btn-small" data-goal-custom="${g.id}">Add</button>
      </div>
    </div>`;
  }).join('');

  return `
  <h1>Bills &amp; goals — ${esc(monthLabel(key))}</h1>
  <p class="lede">${money(paidSum)} of ${money(total)} in bills paid this month. Tick a bill when it leaves the account.</p>
  <section class="card">
    <h2>Recurring bills</h2>
    ${billsHTML}
  </section>
  <section class="card">
    <h2>Savings goals</h2>
    ${goalsHTML}
  </section>`;
}

// ---------- Reports ----------

export function viewReports(state) {
  const rows = HISTORY.map((h) => {
    const saved = round2(h.income - h.spent);
    const rate = h.income > 0 ? (saved / h.income) * 100 : 0;
    return { ...h, saved, rate };
  });
  const best = rows.reduce((a, b) => (b.rate > a.rate ? b : a));
  const tight = rows.reduce((a, b) => (b.rate < a.rate ? b : a));

  const table = rows.map((r) => `<tr>
    <td>${r.label} 2026</td><td class="num">${money(r.income)}</td><td class="num">${money(r.spent)}</td>
    <td class="num">${money(r.saved)}</td><td class="num">${r.rate.toFixed(1)}%</td>
  </tr>`).join('');

  // Five biggest single expenses across October and November.
  const big = [...state.txns]
    .filter((t) => t.kind === 'expense' && (t.date.startsWith('2026-10') || t.date.startsWith('2026-11')))
    .sort((a, b) => b.amt - a.amt || (a.date < b.date ? -1 : 1))
    .slice(0, 5);
  const bigHTML = `<ul class="plain-list">${big.map((t) =>
    `<li><span>${esc(t.desc)}<span class="sub">${t.date} · ${esc(t.cat)}</span></span><strong>${money(t.amt)}</strong></li>`).join('')}</ul>`;

  return `
  <h1>Reports — June to November 2026</h1>
  <p class="lede">Six months of Rivera household money. October and November come straight from the transaction lists; June to September are the same household's monthly summaries.</p>
  <section class="card">
    <h2>Income vs spending — six months</h2>
    <div class="report-chart">${historyBarsSVG(rows, money)}</div>
    <div class="report-summary">Best-saving month: <strong>${best.label} (${best.rate.toFixed(1)}% saved)</strong>. Tightest month: <strong>${tight.label} (${tight.rate.toFixed(1)}% saved)</strong>. Spending stayed inside income every month, and the household saved in each one.</div>
  </section>
  <section class="card">
    <h2>Month by month</h2>
    <table>
      <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th><th class="num">Savings rate</th></tr></thead>
      <tbody>${table}</tbody>
    </table>
  </section>
  <section class="card">
    <h2>Biggest single expenses — October &amp; November</h2>
    ${bigHTML}
  </section>`;
}

// ---------- Planner ----------

export function plannerSplit(state, key) {
  const spent = byCategory(state, key);
  const { income, spent: totalSpent } = monthTotals(state, key);
  let needs = 0, wants = 0;
  for (const c of NEEDS_CATS) needs += spent[c] || 0;
  for (const c of WANTS_CATS) wants += spent[c] || 0;
  needs = round2(needs); wants = round2(wants);
  const savings = round2(income - totalSpent);
  return { income, needs, wants, savings };
}

export function viewPlanner(state) {
  const key = state.month;
  const { income, needs, wants, savings } = plannerSplit(state, key);
  const targets = { needs: round2(income * 0.5), wants: round2(income * 0.3), savings: round2(income * 0.2) };

  if (income === 0) {
    return `
    <h1>Planner — the 50/30/20 split</h1>
    <p class="lede">No income or spending recorded in ${esc(monthLabel(key))} yet — add transactions to see the split.</p>
    <section class="card"><p class="empty">Nothing to split yet. Switch back to October or November, or add a transaction for this month.</p></section>`;
  }

  function row(label, actual, target, pctOfIncome, barClass, note) {
    const pct = income > 0 ? (actual / income) * 100 : 0;
    const diff = round2(actual - target);
    const tag = diff > 0
      ? `<span class="tag over">${money(diff)} over target</span>`
      : `<span class="tag left">${money(-diff)} under target</span>`;
    const markPct = Math.min(100, (target / income) * 100);
    return `<div class="plan-row">
      <div class="plan-head"><strong>${label}</strong><span>${money(actual)} · ${pct.toFixed(1)}% of income</span></div>
      <div class="plan-bar"><div class="plan-fill ${barClass}" style="width:${Math.min(100, pct).toFixed(1)}%"></div><div class="plan-mark" style="left:${markPct.toFixed(1)}%"></div></div>
      <div class="plan-meta"><span>Target ${money(target)} (${pctOfIncome}% of income)</span>${tag}<span>${note}</span></div>
    </div>`;
  }

  const dNeeds = round2(needs - targets.needs);
  const dWants = round2(wants - targets.wants);
  const dSavings = round2(savings - targets.savings);
  const bits = [];
  if (dNeeds > 0) bits.push(`Needs ran ${money(dNeeds)} over target`);
  else bits.push(`Needs came in ${money(-dNeeds)} under target`);
  if (dWants > 0) bits.push(`wants ran ${money(dWants)} over`);
  else bits.push(`wants came in ${money(-dWants)} under`);
  if (dSavings > 0) bits.push(`savings are ${money(dSavings)} ahead of target`);
  else bits.push(`savings are ${money(-dSavings)} short of target`);
  const advice = bits[0].charAt(0).toUpperCase() + bits[0].slice(1) + ', ' + bits.slice(1).join(', ') + '. ' +
    (dNeeds > 0 && dWants < 0
      ? 'Shifting some of the wants slack to needs would balance the month.'
      : 'Keeping wants inside their share is what leaves room to save.');

  return `
  <h1>Planner — the 50/30/20 split</h1>
  <p class="lede">For ${esc(monthLabel(key))}, half of the ${money(income)} income should cover needs, 30% wants, and 20% savings. The black tick on each bar is the target.</p>
  <section class="card">
    ${row('Needs', needs, targets.needs, 50, '', 'Housing, Groceries, Utilities, Transport, Health, Kids, Home')}
    ${row('Wants', wants, targets.wants, 30, 'wants', 'Dining out, Entertainment, Subscriptions, Clothing, Everything else')}
    ${row('Savings', savings, targets.savings, 20, 'savings', 'Whatever income is left after spending')}
    <div class="advice">${esc(advice)}</div>
  </section>`;
}
