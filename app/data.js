// HomeLedger data layer: categories, sample household data, and localStorage.
// One job: own the numbers. Nothing here touches the network.

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#20503c' },
  { id: 'groceries', label: 'Groceries', color: '#7ba05b' },
  { id: 'utilities', label: 'Utilities', color: '#3e7ca6' },
  { id: 'transport', label: 'Transport', color: '#e9a13b' },
  { id: 'dining', label: 'Dining out', color: '#d95f43' },
  { id: 'kids', label: 'Kids', color: '#8a6fc0' },
  { id: 'health', label: 'Health', color: '#4aa88a' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#8a8f98' },
  { id: 'entertainment', label: 'Entertainment', color: '#c98bb9' },
  { id: 'clothing', label: 'Clothing', color: '#b08954' },
  { id: 'home', label: 'Home', color: '#6b7c5e' },
  { id: 'misc', label: 'Everything else', color: '#a3a380' },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[11];

// Monthly budget targets (same targets every month; edit them on the Budgets page).
export const DEFAULT_BUDGETS = {
  housing: 1850, groceries: 700, utilities: 330, transport: 360, dining: 180,
  kids: 300, health: 150, subscriptions: 30, entertainment: 75, clothing: 100,
  home: 120, misc: 50,
};

// A transaction: { id, date: 'YYYY-MM-DD', desc, category, kind: 'income'|'expense', amount, note }
let nextId = 1;
const t = (date, desc, category, kind, amount, note = '') => ({ id: nextId++, date, desc, category, kind, amount, note });

const NOVEMBER_TXNS = [
  t('2026-11-01', 'Salary — Maya Rivera, teacher', 'misc', 'income', 3900, 'Monthly pay'),
  t('2026-11-01', 'Salary — Tom Rivera, electrician', 'misc', 'income', 1225, 'Biweekly pay'),
  t('2026-11-01', 'Rent — Maple Street apartment', 'housing', 'expense', 1850, 'Due the 1st'),
  t('2026-11-02', 'Green Mart weekly shop', 'groceries', 'expense', 142.30),
  t('2026-11-02', 'StreamFlix', 'subscriptions', 'expense', 15.99),
  t('2026-11-02', 'MusicPlus', 'subscriptions', 'expense', 10.99),
  t('2026-11-03', 'Electric — City Power', 'utilities', 'expense', 128.40),
  t('2026-11-03', 'School lunches — Leo & Nina', 'kids', 'expense', 95.00),
  t('2026-11-04', 'Gas — Shell', 'transport', 'expense', 52.00),
  t('2026-11-05', 'Internet — NorthLink', 'utilities', 'expense', 65.00),
  t('2026-11-06', 'Pizza night', 'dining', 'expense', 38.50),
  t('2026-11-07', 'Green Mart weekly shop', 'groceries', 'expense', 118.75),
  t('2026-11-07', 'Pharmacy — cold medicine', 'health', 'expense', 38.20),
  t('2026-11-08', 'Water — City Water', 'utilities', 'expense', 46.20),
  t('2026-11-08', 'Movie night — cinema', 'entertainment', 'expense', 34.00),
  t('2026-11-09', "Leo's soccer season fees", 'kids', 'expense', 140.00),
  t('2026-11-10', 'Farmers market', 'groceries', 'expense', 46.50),
  t('2026-11-10', 'Cloud storage', 'subscriptions', 'expense', 2.99),
  t('2026-11-11', 'Bus passes — both adults', 'transport', 'expense', 120.00),
  t('2026-11-12', 'Phone — Tello Mobile', 'utilities', 'expense', 85.00),
  t('2026-11-12', 'Light bulbs & air filters', 'home', 'expense', 24.30),
  t('2026-11-13', 'Lunch with friends', 'dining', 'expense', 27.40),
  t('2026-11-14', 'Green Mart weekly shop', 'groceries', 'expense', 156.20),
  t('2026-11-14', 'Winter jackets — kids', 'clothing', 'expense', 86.40),
  t('2026-11-15', 'Salary — Tom Rivera, electrician', 'misc', 'income', 1225, 'Biweekly pay'),
  t('2026-11-15', 'Gym membership', 'health', 'expense', 45.00),
  t('2026-11-16', "Nina's art class", 'kids', 'expense', 60.00),
  t('2026-11-17', 'Gas — Shell', 'transport', 'expense', 44.50),
  t('2026-11-18', 'Takeout — Thai', 'dining', 'expense', 42.75),
  t('2026-11-19', 'Green Mart weekly shop', 'groceries', 'expense', 98.40),
  t('2026-11-19', 'Plumber visit — kitchen tap', 'home', 'expense', 95.00),
  t('2026-11-20', 'Car insurance — monthly', 'transport', 'expense', 132.00),
  t('2026-11-20', 'Side job — Tom, weekend wiring', 'misc', 'income', 320, 'Weekend work'),
  t('2026-11-21', 'Coffee & pastries', 'dining', 'expense', 16.25),
  t('2026-11-22', 'School supplies', 'kids', 'expense', 32.45),
  t('2026-11-22', 'Board game — family night', 'entertainment', 'expense', 28.50),
  t('2026-11-23', 'Green Mart weekly shop', 'groceries', 'expense', 131.85),
  t('2026-11-24', 'Dentist copay — Maya', 'health', 'expense', 55.00),
  t('2026-11-24', "Dinner at Rosa's", 'dining', 'expense', 64.80),
  t('2026-11-25', 'Bakery — Thanksgiving pies', 'groceries', 'expense', 18.60),
  t('2026-11-25', 'Gift for Aunt Rosa', 'misc', 'expense', 35.00),
];

const OCTOBER_TXNS = [
  t('2026-10-01', 'Salary — Maya Rivera, teacher', 'misc', 'income', 3900, 'Monthly pay'),
  t('2026-10-01', 'Salary — Tom Rivera, electrician', 'misc', 'income', 1225, 'Biweekly pay'),
  t('2026-10-01', 'Rent — Maple Street apartment', 'housing', 'expense', 1850, 'Due the 1st'),
  t('2026-10-02', 'StreamFlix', 'subscriptions', 'expense', 15.99),
  t('2026-10-02', 'MusicPlus', 'subscriptions', 'expense', 10.99),
  t('2026-10-03', 'Green Mart weekly shop', 'groceries', 'expense', 138.90),
  t('2026-10-04', 'Electric — City Power', 'utilities', 'expense', 121.80),
  t('2026-10-05', 'Internet — NorthLink', 'utilities', 'expense', 65.00),
  t('2026-10-06', 'Gas — Shell', 'transport', 'expense', 48.60),
  t('2026-10-08', 'Water — City Water', 'utilities', 'expense', 44.10),
  t('2026-10-09', 'Green Mart weekly shop', 'groceries', 'expense', 152.40),
  t('2026-10-10', 'Cloud storage', 'subscriptions', 'expense', 2.99),
  t('2026-10-11', 'Bus passes — both adults', 'transport', 'expense', 120.00),
  t('2026-10-12', 'Phone — Tello Mobile', 'utilities', 'expense', 85.00),
  t('2026-10-13', 'School lunches — Leo & Nina', 'kids', 'expense', 95.00),
  t('2026-10-14', 'Takeout — pizza', 'dining', 'expense', 41.20),
  t('2026-10-15', 'Salary — Tom Rivera, electrician', 'misc', 'income', 1225, 'Biweekly pay'),
  t('2026-10-15', 'Gym membership', 'health', 'expense', 45.00),
  t('2026-10-16', 'Green Mart weekly shop', 'groceries', 'expense', 167.30),
  t('2026-10-17', "Leo's soccer gear", 'kids', 'expense', 74.50),
  t('2026-10-18', 'Side job — Tom, weekend wiring', 'misc', 'income', 260, 'Weekend work'),
  t('2026-10-19', 'Dentist copay — Leo', 'health', 'expense', 40.00),
  t('2026-10-20', 'Car insurance — monthly', 'transport', 'expense', 132.00),
  t('2026-10-21', 'Dinner out — anniversary', 'dining', 'expense', 72.50),
  t('2026-10-22', 'Green Mart weekly shop', 'groceries', 'expense', 121.10),
  t('2026-10-23', 'New shoes — Nina', 'clothing', 'expense', 64.00),
  t('2026-10-24', 'Movie night — cinema', 'entertainment', 'expense', 31.00),
  t('2026-10-25', 'Farmers market', 'groceries', 'expense', 52.80),
  t('2026-10-26', 'Home — curtain rod & hooks', 'home', 'expense', 38.20),
  t('2026-10-27', 'Pharmacy — vitamins', 'health', 'expense', 25.40),
  t('2026-10-28', 'Coffee & pastries', 'dining', 'expense', 14.75),
  t('2026-10-29', 'Gas — Shell', 'transport', 'expense', 51.30),
  t('2026-10-30', 'Halloween costumes — kids', 'kids', 'expense', 58.00),
  t('2026-10-31', 'Pumpkin patch & hayride', 'entertainment', 'expense', 24.00),
];

// December: no spending recorded yet — bills and budgets are set, the month is
// planned. A month with no transactions is a real state, shown honestly.
const DECEMBER_TXNS = [];

export const SAMPLE_TXNS = [...OCTOBER_TXNS, ...NOVEMBER_TXNS, ...DECEMBER_TXNS];

// Recurring bills: { id, name, amount, day (of month), category, note }
// paid is stored per month as a set of bill ids in state.paidBills[monthKey].
export const SAMPLE_BILLS = [
  { id: 'b-rent', name: 'Rent — Maple Street apartment', amount: 1850, day: 1, category: 'housing', note: 'Bank transfer' },
  { id: 'b-stream', name: 'StreamFlix', amount: 15.99, day: 2, category: 'subscriptions', note: 'Card' },
  { id: 'b-music', name: 'MusicPlus', amount: 10.99, day: 2, category: 'subscriptions', note: 'Card' },
  { id: 'b-electric', name: 'Electric — City Power', amount: 128.40, day: 3, category: 'utilities', note: 'Autopay' },
  { id: 'b-internet', name: 'Internet — NorthLink', amount: 65, day: 5, category: 'utilities', note: 'Autopay' },
  { id: 'b-water', name: 'Water — City Water', amount: 46.20, day: 8, category: 'utilities', note: 'Autopay' },
  { id: 'b-cloud', name: 'Cloud storage', amount: 2.99, day: 10, category: 'subscriptions', note: 'Card' },
  { id: 'b-phone', name: 'Phone — Tello Mobile', amount: 85, day: 12, category: 'utilities', note: 'Autopay' },
  { id: 'b-gym', name: 'Gym membership', amount: 45, day: 15, category: 'health', note: 'Card' },
  { id: 'b-insurance', name: 'Car insurance — monthly', amount: 132, day: 20, category: 'transport', note: 'Autopay' },
];

export const SAMPLE_GOALS = [
  { id: 'g-emergency', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essentials' },
  { id: 'g-vacation', name: 'Family vacation — Oregon coast', target: 2400, saved: 1150, note: 'Next summer, one week' },
  { id: 'g-car', name: 'New car fund', target: 8000, saved: 2300, note: 'Replace the 2012 sedan' },
];

const STORAGE_KEY = 'homeledger.v1';

function seedState() {
  return {
    budgets: { ...DEFAULT_BUDGETS },
    txns: SAMPLE_TXNS.map((x) => ({ ...x })),
    bills: SAMPLE_BILLS.map((x) => ({ ...x })),
    goals: SAMPLE_GOALS.map((x) => ({ ...x })),
    // bills paid, keyed by month 'YYYY-MM' -> array of bill ids
    paidBills: { '2026-10': SAMPLE_BILLS.map((b) => b.id), '2026-11': SAMPLE_BILLS.map((b) => b.id), '2026-12': [] },
    month: '2026-11',
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const s = JSON.parse(raw);
    if (!s || !Array.isArray(s.txns) || !s.budgets) return seedState();
    return s;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage full or off: keep working in memory */ }
}

export function resetState() {
  const s = seedState();
  saveState(s);
  return s;
}

export const money = (n) => (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money0 = (n) => '$' + Math.round(Math.abs(n)).toLocaleString('en-US');

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthLabel = (key) => {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
};
export const shiftMonth = (key, delta) => {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
export const txnsForMonth = (state, key) => state.txns.filter((x) => x.date.startsWith(key)).sort((a, b) => (a.date < b.date ? 1 : -1));
export const monthTotals = (state, key) => {
  const list = txnsForMonth(state, key);
  let income = 0, spent = 0;
  for (const x of list) { if (x.kind === 'income') income += x.amount; else spent += x.amount; }
  return { income, spent, left: income - spent, rate: income > 0 ? Math.max(0, (income - spent) / income) : 0, count: list.length };
};
export const spendByCategory = (state, key) => {
  const out = {};
  for (const x of txnsForMonth(state, key)) {
    if (x.kind !== 'expense') continue;
    out[x.category] = (out[x.category] || 0) + x.amount;
  }
  return out;
};
