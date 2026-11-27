// HomeLedger data: the Rivera household's sample figures.
// Every number on the site is computed from these tables at run time;
// nothing on a page is a hard-coded total.

export const CATEGORIES = [
  { name: 'Housing', color: '#20503c' },
  { name: 'Groceries', color: '#7ba05b' },
  { name: 'Utilities', color: '#3e7ca6' },
  { name: 'Transport', color: '#e9a13b' },
  { name: 'Dining out', color: '#d95f43' },
  { name: 'Kids', color: '#8a6fc0' },
  { name: 'Health', color: '#4aa88a' },
  { name: 'Subscriptions', color: '#8a8f98' },
  { name: 'Entertainment', color: '#c98bb9' },
  { name: 'Clothing', color: '#b08954' },
  { name: 'Home', color: '#6b7c5e' },
  { name: 'Everything else', color: '#a3a380' },
];

export const TARGETS = {
  'Housing': 1850,
  'Groceries': 700,
  'Utilities': 330,
  'Transport': 360,
  'Dining out': 180,
  'Kids': 300,
  'Health': 150,
  'Subscriptions': 30,
  'Entertainment': 75,
  'Clothing': 100,
  'Home': 120,
  'Everything else': 50,
};

// [date, description, category, kind, amount, note?]
const NOV = [
  ['2026-11-01', 'Salary — Maya Rivera, teacher', 'Everything else', 'income', 3900, 'Monthly pay'],
  ['2026-11-01', 'Salary — Tom Rivera, electrician', 'Everything else', 'income', 1225, 'Biweekly pay'],
  ['2026-11-01', 'Rent — Maple Street apartment', 'Housing', 'expense', 1850, 'Due the 1st'],
  ['2026-11-02', 'Green Mart weekly shop', 'Groceries', 'expense', 142.30],
  ['2026-11-02', 'StreamFlix', 'Subscriptions', 'expense', 15.99],
  ['2026-11-02', 'MusicPlus', 'Subscriptions', 'expense', 10.99],
  ['2026-11-03', 'Electric — City Power', 'Utilities', 'expense', 128.40],
  ['2026-11-03', 'School lunches — Leo & Nina', 'Kids', 'expense', 95.00],
  ['2026-11-04', 'Gas — Shell', 'Transport', 'expense', 52.00],
  ['2026-11-05', 'Internet — NorthLink', 'Utilities', 'expense', 65.00],
  ['2026-11-06', 'Pizza night', 'Dining out', 'expense', 38.50],
  ['2026-11-07', 'Green Mart weekly shop', 'Groceries', 'expense', 118.75],
  ['2026-11-07', 'Pharmacy — cold medicine', 'Health', 'expense', 38.20],
  ['2026-11-08', 'Water — City Water', 'Utilities', 'expense', 46.20],
  ['2026-11-08', 'Movie night — cinema', 'Entertainment', 'expense', 34.00],
  ['2026-11-09', "Leo's soccer season fees", 'Kids', 'expense', 140.00],
  ['2026-11-10', 'Farmers market', 'Groceries', 'expense', 46.50],
  ['2026-11-10', 'Cloud storage', 'Subscriptions', 'expense', 2.99],
  ['2026-11-11', 'Bus passes — both adults', 'Transport', 'expense', 120.00],
  ['2026-11-12', 'Phone — Tello Mobile', 'Utilities', 'expense', 85.00],
  ['2026-11-12', 'Light bulbs & air filters', 'Home', 'expense', 24.30],
  ['2026-11-13', 'Lunch with friends', 'Dining out', 'expense', 27.40],
  ['2026-11-14', 'Green Mart weekly shop', 'Groceries', 'expense', 156.20],
  ['2026-11-14', 'Winter jackets — kids', 'Clothing', 'expense', 86.40],
  ['2026-11-15', 'Salary — Tom Rivera, electrician', 'Everything else', 'income', 1225, 'Biweekly pay'],
  ['2026-11-15', 'Gym membership', 'Health', 'expense', 45.00],
  ['2026-11-16', "Nina's art class", 'Kids', 'expense', 60.00],
  ['2026-11-17', 'Gas — Shell', 'Transport', 'expense', 44.50],
  ['2026-11-18', 'Takeout — Thai', 'Dining out', 'expense', 42.75],
  ['2026-11-19', 'Green Mart weekly shop', 'Groceries', 'expense', 98.40],
  ['2026-11-19', 'Plumber visit — kitchen tap', 'Home', 'expense', 95.00],
  ['2026-11-20', 'Car insurance — monthly', 'Transport', 'expense', 132.00],
  ['2026-11-20', 'Side job — Tom, weekend wiring', 'Everything else', 'income', 320, 'Weekend work'],
  ['2026-11-21', 'Coffee & pastries', 'Dining out', 'expense', 16.25],
  ['2026-11-22', 'School supplies', 'Kids', 'expense', 32.45],
  ['2026-11-22', 'Board game — family night', 'Entertainment', 'expense', 28.50],
  ['2026-11-23', 'Green Mart weekly shop', 'Groceries', 'expense', 131.85],
  ['2026-11-24', 'Dentist copay — Maya', 'Health', 'expense', 55.00],
  ['2026-11-24', "Dinner at Rosa's", 'Dining out', 'expense', 64.80],
  ['2026-11-25', 'Bakery — Thanksgiving pies', 'Groceries', 'expense', 18.60],
  ['2026-11-25', 'Gift for Aunt Rosa', 'Everything else', 'expense', 35.00],
];

const OCT = [
  ['2026-10-01', 'Salary — Maya Rivera, teacher', 'Everything else', 'income', 3900, 'Monthly pay'],
  ['2026-10-01', 'Salary — Tom Rivera, electrician', 'Everything else', 'income', 1225, 'Biweekly pay'],
  ['2026-10-01', 'Rent — Maple Street apartment', 'Housing', 'expense', 1850, 'Due the 1st'],
  ['2026-10-02', 'StreamFlix', 'Subscriptions', 'expense', 15.99],
  ['2026-10-02', 'MusicPlus', 'Subscriptions', 'expense', 10.99],
  ['2026-10-03', 'Green Mart weekly shop', 'Groceries', 'expense', 138.90],
  ['2026-10-04', 'Electric — City Power', 'Utilities', 'expense', 121.80],
  ['2026-10-05', 'Internet — NorthLink', 'Utilities', 'expense', 65.00],
  ['2026-10-06', 'Gas — Shell', 'Transport', 'expense', 48.60],
  ['2026-10-08', 'Water — City Water', 'Utilities', 'expense', 44.10],
  ['2026-10-09', 'Green Mart weekly shop', 'Groceries', 'expense', 152.40],
  ['2026-10-10', 'Cloud storage', 'Subscriptions', 'expense', 2.99],
  ['2026-10-11', 'Bus passes — both adults', 'Transport', 'expense', 120.00],
  ['2026-10-12', 'Phone — Tello Mobile', 'Utilities', 'expense', 85.00],
  ['2026-10-13', 'School lunches — Leo & Nina', 'Kids', 'expense', 95.00],
  ['2026-10-14', 'Takeout — pizza', 'Dining out', 'expense', 41.20],
  ['2026-10-15', 'Salary — Tom Rivera, electrician', 'Everything else', 'income', 1225, 'Biweekly pay'],
  ['2026-10-15', 'Gym membership', 'Health', 'expense', 45.00],
  ['2026-10-16', 'Green Mart weekly shop', 'Groceries', 'expense', 167.30],
  ['2026-10-17', "Leo's soccer gear", 'Kids', 'expense', 74.50],
  ['2026-10-18', 'Side job — Tom, weekend wiring', 'Everything else', 'income', 260, 'Weekend work'],
  ['2026-10-19', 'Dentist copay — Leo', 'Health', 'expense', 40.00],
  ['2026-10-20', 'Car insurance — monthly', 'Transport', 'expense', 132.00],
  ['2026-10-21', 'Dinner out — anniversary', 'Dining out', 'expense', 72.50],
  ['2026-10-22', 'Green Mart weekly shop', 'Groceries', 'expense', 121.10],
  ['2026-10-23', 'New shoes — Nina', 'Clothing', 'expense', 64.00],
  ['2026-10-24', 'Movie night — cinema', 'Entertainment', 'expense', 31.00],
  ['2026-10-25', 'Farmers market', 'Groceries', 'expense', 52.80],
  ['2026-10-26', 'Home — curtain rod & hooks', 'Home', 'expense', 38.20],
  ['2026-10-27', 'Pharmacy — vitamins', 'Health', 'expense', 25.40],
  ['2026-10-28', 'Coffee & pastries', 'Dining out', 'expense', 14.75],
  ['2026-10-29', 'Gas — Shell', 'Transport', 'expense', 51.30],
  ['2026-10-30', 'Halloween costumes — kids', 'Kids', 'expense', 58.00],
  ['2026-10-31', 'Pumpkin patch & hayride', 'Entertainment', 'expense', 24.00],
];

export function seedTransactions() {
  const rows = [];
  for (const [date, desc, cat, kind, amt, note] of [...OCT, ...NOV]) {
    rows.push({ id: rows.length + 1, date, desc, cat, kind, amt, note: note || '' });
  }
  return rows;
}

// [name, amount, due day, category, method]
const BILL_ROWS = [
  ['Rent — Maple Street apartment', 1850, 1, 'Housing', 'Bank transfer'],
  ['StreamFlix', 15.99, 2, 'Subscriptions', 'Card'],
  ['MusicPlus', 10.99, 2, 'Subscriptions', 'Card'],
  ['Electric — City Power', 128.40, 3, 'Utilities', 'Autopay'],
  ['Internet — NorthLink', 65, 5, 'Utilities', 'Autopay'],
  ['Water — City Water', 46.20, 8, 'Utilities', 'Autopay'],
  ['Cloud storage', 2.99, 10, 'Subscriptions', 'Card'],
  ['Phone — Tello Mobile', 85, 12, 'Utilities', 'Autopay'],
  ['Gym membership', 45, 15, 'Health', 'Card'],
  ['Car insurance — monthly', 132, 20, 'Transport', 'Autopay'],
];

export function seedBills() {
  return BILL_ROWS.map(([name, amt, day, cat, method], i) => ({
    id: i + 1, name, amt, day, cat, method,
  }));
}

export function seedGoals() {
  return [
    { id: 1, name: 'Emergency fund', saved: 6400, target: 10000, note: 'Six months of essentials' },
    { id: 2, name: 'Family vacation — Oregon coast', saved: 1150, target: 2400, note: 'Next summer, one week' },
    { id: 3, name: 'New car fund', saved: 2300, target: 8000, note: 'Replace the 2012 sedan' },
  ];
}

// Monthly summary figures, June–November 2026. October and November are the
// exact totals of the transaction tables above; June–September are sample
// summaries for the same household.
export const HISTORY = [
  { key: '2026-06', label: 'Jun', income: 6670, spent: 4180 },
  { key: '2026-07', label: 'Jul', income: 6670, spent: 4310 },
  { key: '2026-08', label: 'Aug', income: 6670, spent: 4050 },
  { key: '2026-09', label: 'Sep', income: 6670, spent: 4390 },
  { key: '2026-10', label: 'Oct', income: 6610, spent: 3803.82 },
  { key: '2026-11', label: 'Nov', income: 6670, spent: 4224.22 },
];

// 50/30/20 split: which spending categories count as needs, which as wants.
export const NEEDS_CATS = ['Housing', 'Groceries', 'Utilities', 'Transport', 'Health', 'Kids', 'Home'];
export const WANTS_CATS = ['Dining out', 'Entertainment', 'Subscriptions', 'Clothing', 'Everything else'];

export const MONTHS = [
  { key: '2026-10', label: 'October 2026' },
  { key: '2026-11', label: 'November 2026' },
  { key: '2026-12', label: 'December 2026' },
];
export const CURRENT_MONTH = '2026-11';

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function monthLabel(key) {
  const m = MONTHS.find((x) => x.key === key);
  return m ? m.label : key;
}

export function nextMonthKey(key) {
  const i = MONTHS.findIndex((x) => x.key === key);
  return i >= 0 && i < MONTHS.length - 1 ? MONTHS[i + 1].key : null;
}
