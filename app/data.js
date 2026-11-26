// HomeLedger — the numbers: categories, sample household data, saved state.
// This file owns the data. It never touches the network.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#20503c' },
  { id: 'groceries', name: 'Groceries', color: '#7ba05b' },
  { id: 'utilities', name: 'Utilities', color: '#3e7ca6' },
  { id: 'transport', name: 'Transport', color: '#e9a13b' },
  { id: 'dining', name: 'Dining out', color: '#d95f43' },
  { id: 'kids', name: 'Kids', color: '#8a6fc0' },
  { id: 'health', name: 'Health', color: '#4aa88a' },
  { id: 'subscriptions', name: 'Subscriptions', color: '#8a8f98' },
  { id: 'entertainment', name: 'Entertainment', color: '#c98bb9' },
  { id: 'clothing', name: 'Clothing', color: '#b08954' },
  { id: 'home', name: 'Home', color: '#6b7c5e' },
  { id: 'misc', name: 'Everything else', color: '#a3a380' },
];

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

// Monthly targets, the same every month until the household changes them.
export const TARGETS = {
  housing: 1850,
  groceries: 700,
  utilities: 330,
  transport: 360,
  dining: 180,
  kids: 300,
  health: 150,
  subscriptions: 30,
  entertainment: 75,
  clothing: 100,
  home: 120,
  misc: 50,
};

export const TARGET_TOTAL = Object.values(TARGETS).reduce((a, b) => a + b, 0);

// One transaction: date, description, category, income or expense, amount, note.
let seq = 1;
function txn(date, desc, cat, kind, amount, note) {
  return { id: seq++, date, desc, cat, kind, amount, note: note || '' };
}

const NOVEMBER = [
  txn('2026-11-01', 'Salary — Maya Rivera, teacher', 'misc', 'income', 3900, 'Monthly pay'),
  txn('2026-11-01', 'Salary — Tom Rivera, electrician', 'misc', 'income', 1225, 'Biweekly pay'),
  txn('2026-11-01', 'Rent — Maple Street apartment', 'housing', 'expense', 1850, 'Due the 1st'),
  txn('2026-11-02', 'Green Mart weekly shop', 'groceries', 'expense', 142.30),
  txn('2026-11-02', 'StreamFlix', 'subscriptions', 'expense', 15.99),
  txn('2026-11-02', 'MusicPlus', 'subscriptions', 'expense', 10.99),
  txn('2026-11-03', 'Electric — City Power', 'utilities', 'expense', 128.40),
  txn('2026-11-03', 'School lunches — Leo & Nina', 'kids', 'expense', 95.00),
  txn('2026-11-04', 'Gas — Shell', 'transport', 'expense', 52.00),
  txn('2026-11-05', 'Internet — NorthLink', 'utilities', 'expense', 65.00),
  txn('2026-11-06', 'Pizza night', 'dining', 'expense', 38.50),
  txn('2026-11-07', 'Green Mart weekly shop', 'groceries', 'expense', 118.75),
  txn('2026-11-07', 'Pharmacy — cold medicine', 'health', 'expense', 38.20),
  txn('2026-11-08', 'Water — City Water', 'utilities', 'expense', 46.20),
  txn('2026-11-08', 'Movie night — cinema', 'entertainment', 'expense', 34.00),
  txn('2026-11-09', "Leo's soccer season fees", 'kids', 'expense', 140.00),
  txn('2026-11-10', 'Farmers market', 'groceries', 'expense', 46.50),
  txn('2026-11-10', 'Cloud storage', 'subscriptions', 'expense', 2.99),
  txn('2026-11-11', 'Bus passes — both adults', 'transport', 'expense', 120.00),
  txn('2026-11-12', 'Phone — Tello Mobile', 'utilities', 'expense', 85.00),
  txn('2026-11-12', 'Light bulbs & air filters', 'home', 'expense', 24.30),
  txn('2026-11-13', 'Lunch with friends', 'dining', 'expense', 27.40),
  txn('2026-11-14', 'Green Mart weekly shop', 'groceries', 'expense', 156.20),
  txn('2026-11-14', 'Winter jackets — kids', 'clothing', 'expense', 86.40),
  txn('2026-11-15', 'Salary — Tom Rivera, electrician', 'misc', 'income', 1225, 'Biweekly pay'),
  txn('2026-11-15', 'Gym membership', 'health', 'expense', 45.00),
  txn('2026-11-16', "Nina's art class", 'kids', 'expense', 60.00),
  txn('2026-11-17', 'Gas — Shell', 'transport', 'expense', 44.50),
  txn('2026-11-18', 'Takeout — Thai', 'dining', 'expense', 42.75),
  txn('2026-11-19', 'Green Mart weekly shop', 'groceries', 'expense', 98.40),
  txn('2026-11-19', 'Plumber visit — kitchen tap', 'home', 'expense', 95.00),
  txn('2026-11-20', 'Car insurance — monthly', 'transport', 'expense', 132.00),
  txn('2026-11-20', 'Side job — Tom, weekend wiring', 'misc', 'income', 320, 'Weekend work'),
  txn('2026-11-21', 'Coffee & pastries', 'dining', 'expense', 16.25),
  txn('2026-11-22', 'School supplies', 'kids', 'expense', 32.45),
  txn('2026-11-22', 'Board game — family night', 'entertainment', 'expense', 28.50),
  txn('2026-11-23', 'Green Mart weekly shop', 'groceries', 'expense', 131.85),
  txn('2026-11-24', 'Dentist copay — Maya', 'health', 'expense', 55.00),
  txn('2026-11-24', "Dinner at Rosa's", 'dining', 'expense', 64.80),
  txn('2026-11-25', 'Bakery — Thanksgiving pies', 'groceries', 'expense', 18.60),
  txn('2026-11-25', 'Gift for Aunt Rosa', 'misc', 'expense', 35.00),
];

const OCTOBER = [
  txn('2026-10-01', 'Salary — Maya Rivera, teacher', 'misc', 'income', 3900, 'Monthly pay'),
  txn('2026-10-01', 'Salary — Tom Rivera, electrician', 'misc', 'income', 1225, 'Biweekly pay'),
  txn('2026-10-01', 'Rent — Maple Street apartment', 'housing', 'expense', 1850, 'Due the 1st'),
  txn('2026-10-02', 'StreamFlix', 'subscriptions', 'expense', 15.99),
  txn('2026-10-02', 'MusicPlus', 'subscriptions', 'expense', 10.99),
  txn('2026-10-03', 'Green Mart weekly shop', 'groceries', 'expense', 138.90),
  txn('2026-10-04', 'Electric — City Power', 'utilities', 'expense', 121.80),
  txn('2026-10-05', 'Internet — NorthLink', 'utilities', 'expense', 65.00),
  txn('2026-10-06', 'Gas — Shell', 'transport', 'expense', 48.60),
  txn('2026-10-08', 'Water — City Water', 'utilities', 'expense', 44.10),
  txn('2026-10-09', 'Green Mart weekly shop', 'groceries', 'expense', 152.40),
  txn('2026-10-10', 'Cloud storage', 'subscriptions', 'expense', 2.99),
  txn('2026-10-11', 'Bus passes — both adults', 'transport', 'expense', 120.00),
  txn('2026-10-12', 'Phone — Tello Mobile', 'utilities', 'expense', 85.00),
  txn('2026-10-13', 'School lunches — Leo & Nina', 'kids', 'expense', 95.00),
  txn('2026-10-14', 'Takeout — pizza', 'dining', 'expense', 41.20),
  txn('2026-10-15', 'Salary — Tom Rivera, electrician', 'misc', 'income', 1225, 'Biweekly pay'),
  txn('2026-10-15', 'Gym membership', 'health', 'expense', 45.00),
  txn('2026-10-16', 'Green Mart weekly shop', 'groceries', 'expense', 167.30),
  txn('2026-10-17', "Leo's soccer gear", 'kids', 'expense', 74.50),
  txn('2026-10-18', 'Side job — Tom, weekend wiring', 'misc', 'income', 260, 'Weekend work'),
  txn('2026-10-19', 'Dentist copay — Leo', 'health', 'expense', 40.00),
  txn('2026-10-20', 'Car insurance — monthly', 'transport', 'expense', 132.00),
  txn('2026-10-21', 'Dinner out — anniversary', 'dining', 'expense', 72.50),
  txn('2026-10-22', 'Green Mart weekly shop', 'groceries', 'expense', 121.10),
  txn('2026-10-23', 'New shoes — Nina', 'clothing', 'expense', 64.00),
  txn('2026-10-24', 'Movie night — cinema', 'entertainment', 'expense', 31.00),
  txn('2026-10-25', 'Farmers market', 'groceries', 'expense', 52.80),
  txn('2026-10-26', 'Home — curtain rod & hooks', 'home', 'expense', 38.20),
  txn('2026-10-27', 'Pharmacy — vitamins', 'health', 'expense', 25.40),
  txn('2026-10-28', 'Coffee & pastries', 'dining', 'expense', 14.75),
  txn('2026-10-29', 'Gas — Shell', 'transport', 'expense', 51.30),
  txn('2026-10-30', 'Halloween costumes — kids', 'kids', 'expense', 58.00),
  txn('2026-10-31', 'Pumpkin patch & hayride', 'entertainment', 'expense', 24.00),
];

export const SAMPLE_TXNS = [...OCTOBER, ...NOVEMBER];

export function nextTxnId(state) {
  return state.txns.reduce((m, t) => Math.max(m, t.id), 0) + 1;
}

// Recurring bills: name, amount, day of the month, category, how it is paid.
export const SAMPLE_BILLS = [
  { id: 'rent', name: 'Rent — Maple Street apartment', amount: 1850, day: 1, cat: 'housing', method: 'Bank transfer' },
  { id: 'streamflix', name: 'StreamFlix', amount: 15.99, day: 2, cat: 'subscriptions', method: 'Card' },
  { id: 'musicplus', name: 'MusicPlus', amount: 10.99, day: 2, cat: 'subscriptions', method: 'Card' },
  { id: 'electric', name: 'Electric — City Power', amount: 128.40, day: 3, cat: 'utilities', method: 'Autopay' },
  { id: 'internet', name: 'Internet — NorthLink', amount: 65, day: 5, cat: 'utilities', method: 'Autopay' },
  { id: 'water', name: 'Water — City Water', amount: 46.20, day: 8, cat: 'utilities', method: 'Autopay' },
  { id: 'cloud', name: 'Cloud storage', amount: 2.99, day: 10, cat: 'subscriptions', method: 'Card' },
  { id: 'phone', name: 'Phone — Tello Mobile', amount: 85, day: 12, cat: 'utilities', method: 'Autopay' },
  { id: 'gym', name: 'Gym membership', amount: 45, day: 15, cat: 'health', method: 'Card' },
  { id: 'insurance', name: 'Car insurance — monthly', amount: 132, day: 20, cat: 'transport', method: 'Autopay' },
];

// Savings goals: what is saved so far, the target, and why it matters.
export const SAMPLE_GOALS = [
  { id: 'emergency', name: 'Emergency fund', saved: 6400, target: 10000, note: 'Six months of essentials' },
  { id: 'vacation', name: 'Family vacation — Oregon coast', saved: 1150, target: 2400, note: 'Next summer, one week' },
  { id: 'car', name: 'New car fund', saved: 2300, target: 8000, note: 'Replace the 2012 sedan' },
];

export const STORE_KEY = 'homeledger.v1';
export const CURRENT_MONTH = '2026-11';

function freshState() {
  const allBills = SAMPLE_BILLS.map((b) => b.id);
  return {
    targets: { ...TARGETS },
    txns: SAMPLE_TXNS.map((t) => ({ ...t })),
    bills: SAMPLE_BILLS.map((b) => ({ ...b })),
    goals: SAMPLE_GOALS.map((g) => ({ ...g })),
    paid: { '2026-10': [...allBills], '2026-11': [...allBills], '2026-12': [] },
    month: CURRENT_MONTH,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.txns) || !parsed.targets) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or switched off: the page keeps working in memory.
  }
}

export function resetState() {
  const state = freshState();
  saveState(state);
  return state;
}

// --- Month helpers (months are 'YYYY-MM' strings) ---

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function monthLabel(key) {
  const [year, month] = key.split('-').map(Number);
  return MONTH_NAMES[month - 1] + ' ' + year;
}

export function shortMonthLabel(key) {
  const [year, month] = key.split('-').map(Number);
  return MONTH_NAMES[month - 1].slice(0, 3) + ' ' + year;
}

export function shiftMonth(key, delta) {
  const [year, month] = key.split('-').map(Number);
  const d = new Date(year, month - 1 + delta, 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

export function monthTxns(state, key) {
  return state.txns
    .filter((t) => t.date.startsWith(key))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
}

export function monthTotals(state, key) {
  let income = 0;
  let spent = 0;
  for (const t of monthTxns(state, key)) {
    if (t.kind === 'income') income += t.amount;
    else spent += t.amount;
  }
  const left = income - spent;
  return {
    income,
    spent,
    left,
    count: monthTxns(state, key).length,
    rate: income > 0 ? Math.max(0, left / income) : 0,
  };
}

export function spendByCategory(state, key) {
  const out = {};
  for (const t of monthTxns(state, key)) {
    if (t.kind !== 'expense') continue;
    out[t.cat] = (out[t.cat] || 0) + t.amount;
  }
  return out;
}

// --- Money formatting ---

export function money(n) {
  const sign = n < 0 ? '-$' : '$';
  return sign + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyWhole(n) {
  return '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
}

export function pct(n) {
  return Math.round(n * 100) + '%';
}
