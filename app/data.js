// HomeLedger sample data: one household, the Riveras.
// Every figure on the site is computed from these rows at run time.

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
  { id: 'everything', name: 'Everything else', color: '#a3a380' },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
export const categoryByName = (name) => CATEGORIES.find((c) => c.name === name);

// Monthly budget targets, same every month. Total $4,245.
export const BUDGET_TARGETS = {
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
  everything: 50,
};

// Each row: [date, description, category name, kind, amount, note?]
export const SAMPLE_TRANSACTIONS = [
  // November 2026 — 41 rows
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
  // October 2026 — 34 rows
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

// Recurring bills. Each has a paid toggle stored per month.
export const BILLS = [
  { id: 'rent', name: 'Rent — Maple Street apartment', amount: 1850, day: 1, cat: 'housing', method: 'Bank transfer' },
  { id: 'streamflix', name: 'StreamFlix', amount: 15.99, day: 2, cat: 'subscriptions', method: 'Card' },
  { id: 'musicplus', name: 'MusicPlus', amount: 10.99, day: 2, cat: 'subscriptions', method: 'Card' },
  { id: 'electric', name: 'Electric — City Power', amount: 128.40, day: 3, cat: 'utilities', method: 'Autopay' },
  { id: 'internet', name: 'Internet — NorthLink', amount: 65, day: 5, cat: 'utilities', method: 'Autopay' },
  { id: 'water', name: 'Water — City Water', amount: 46.20, day: 8, cat: 'utilities', method: 'Autopay' },
  { id: 'cloud', name: 'Cloud storage', amount: 2.99, day: 10, cat: 'subscriptions', method: 'Card' },
  { id: 'phone', name: 'Phone — Tello Mobile', amount: 85, day: 12, cat: 'utilities', method: 'Autopay' },
  { id: 'gym', name: 'Gym membership', amount: 45, day: 15, cat: 'health', method: 'Card' },
  { id: 'carinsurance', name: 'Car insurance — monthly', amount: 132, day: 20, cat: 'transport', method: 'Autopay' },
];

// Savings goals.
export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', saved: 6400, target: 10000, note: 'Six months of essentials' },
  { id: 'vacation', name: 'Family vacation — Oregon coast', saved: 1150, target: 2400, note: 'Next summer, one week' },
  { id: 'car', name: 'New car fund', saved: 2300, target: 8000, note: 'Replace the 2012 sedan' },
];

// Six-month summary history. October and November come from the transaction
// lists above; June–September are the same household's monthly summaries.
export const HISTORY_SUMMARY = [
  { month: '2026-06', income: 6670, spent: 4180 },
  { month: '2026-07', income: 6670, spent: 4310 },
  { month: '2026-08', income: 6670, spent: 4050 },
  { month: '2026-09', income: 6670, spent: 4390 },
];

// 50/30/20 split: which categories count as needs and which as wants.
export const NEEDS_CATS = ['housing', 'groceries', 'utilities', 'transport', 'health', 'kids', 'home'];
export const WANTS_CATS = ['dining', 'entertainment', 'subscriptions', 'clothing', 'everything'];

export const MONTHS = ['2026-10', '2026-11', '2026-12'];
export const CURRENT_MONTH = '2026-11';

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
