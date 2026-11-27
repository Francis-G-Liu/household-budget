// Hearth budget data: the seed ledger for the Rivera household, November 2026.
// Every figure on the site is computed from this ledger, so totals, budgets and
// charts can never disagree with each other. The store persists edits in
// localStorage under one key and falls back to this seed on first load.

export const STORE_KEY = 'hearth-budget-v1';

export const HOUSEHOLD = {
  name: 'The Rivera Household',
  members: ['Maya Rivera', 'Jordan Rivera'],
  month: '2026-11',
  monthLabel: 'November 2026',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#8a6d5b' },
  { id: 'groceries', label: 'Groceries', color: '#7a9b76' },
  { id: 'dining', label: 'Dining Out', color: '#c96f4a' },
  { id: 'transport', label: 'Transport', color: '#5b7a99' },
  { id: 'utilities', label: 'Utilities', color: '#d9a441' },
  { id: 'entertainment', label: 'Entertainment', color: '#8e6ba8' },
  { id: 'health', label: 'Health', color: '#4a9b8e' },
  { id: 'shopping', label: 'Shopping', color: '#c65d7b' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#6b7fa3' },
  { id: 'other', label: 'Other', color: '#8a8d91' },
];

export const BUDGETS = {
  housing: 1850,
  groceries: 720,
  dining: 260,
  transport: 310,
  utilities: 240,
  entertainment: 150,
  health: 180,
  shopping: 220,
  subscriptions: 85,
  other: 120,
};

export const MONTHLY_INCOME = 6170;

export const SEED_TRANSACTIONS = [
  { id: 't001', date: '2026-11-01', desc: 'Maple Court rent', category: 'housing', amount: 1850.0, type: 'expense' },
  { id: 't002', date: '2026-11-01', desc: 'Maya salary — Northwind Studio', category: 'other', amount: 4850.0, type: 'income' },
  { id: 't003', date: '2026-11-01', desc: 'Metro monthly pass', category: 'transport', amount: 98.0, type: 'expense' },
  { id: 't004', date: '2026-11-02', desc: 'GreenMart weekly shop', category: 'groceries', amount: 148.2, type: 'expense' },
  { id: 't005', date: '2026-11-02', desc: 'Music streaming', category: 'subscriptions', amount: 10.99, type: 'expense' },
  { id: 't006', date: '2026-11-03', desc: 'Bean & Leaf Café', category: 'dining', amount: 18.5, type: 'expense' },
  { id: 't007', date: '2026-11-03', desc: 'Cloud storage', category: 'subscriptions', amount: 2.99, type: 'expense' },
  { id: 't008', date: '2026-11-04', desc: 'City Power & Light', category: 'utilities', amount: 86.4, type: 'expense' },
  { id: 't009', date: '2026-11-05', desc: 'Gas — Route 9 station', category: 'transport', amount: 42.3, type: 'expense' },
  { id: 't010', date: '2026-11-05', desc: 'Pharmacy — cold medicine', category: 'health', amount: 24.6, type: 'expense' },
  { id: 't011', date: '2026-11-06', desc: 'GreenMart weekly shop', category: 'groceries', amount: 96.4, type: 'expense' },
  { id: 't012', date: '2026-11-06', desc: 'Cedar Cinema — two tickets', category: 'entertainment', amount: 32.0, type: 'expense' },
  { id: 't013', date: '2026-11-07', desc: 'Noodle House dinner', category: 'dining', amount: 46.2, type: 'expense' },
  { id: 't014', date: '2026-11-08', desc: 'Water bill', category: 'utilities', amount: 42.1, type: 'expense' },
  { id: 't015', date: '2026-11-08', desc: 'New running shoes', category: 'shopping', amount: 89.99, type: 'expense' },
  { id: 't016', date: '2026-11-09', desc: 'Farmers market', category: 'groceries', amount: 42.75, type: 'expense' },
  { id: 't017', date: '2026-11-09', desc: 'Video streaming', category: 'subscriptions', amount: 15.49, type: 'expense' },
  { id: 't018', date: '2026-11-10', desc: 'Internet — FiberLink', category: 'utilities', amount: 65.0, type: 'expense' },
  { id: 't019', date: '2026-11-11', desc: 'Pizza night', category: 'dining', amount: 38.75, type: 'expense' },
  { id: 't020', date: '2026-11-12', desc: 'Rideshare to the airport', category: 'transport', amount: 18.75, type: 'expense' },
  { id: 't021', date: '2026-11-12', desc: 'Birthday gift for Aunt Rosa', category: 'other', amount: 35.0, type: 'expense' },
  { id: 't022', date: '2026-11-13', desc: 'GreenMart weekly shop', category: 'groceries', amount: 121.6, type: 'expense' },
  { id: 't023', date: '2026-11-13', desc: 'Dental checkup', category: 'health', amount: 85.0, type: 'expense' },
  { id: 't024', date: '2026-11-14', desc: 'Jordan freelance — logo work', category: 'other', amount: 1320.0, type: 'income' },
  { id: 't025', date: '2026-11-14', desc: 'Film rental', category: 'entertainment', amount: 12.99, type: 'expense' },
  { id: 't026', date: '2026-11-15', desc: 'Bean & Leaf Café', category: 'dining', amount: 22.4, type: 'expense' },
  { id: 't027', date: '2026-11-15', desc: 'News subscription', category: 'subscriptions', amount: 9.99, type: 'expense' },
  { id: 't028', date: '2026-11-16', desc: 'Kitchenware — cast iron pan', category: 'shopping', amount: 46.5, type: 'expense' },
  { id: 't029', date: '2026-11-17', desc: 'Corner grocer top-up', category: 'groceries', amount: 58.3, type: 'expense' },
  { id: 't030', date: '2026-11-17', desc: 'Fitness app', category: 'subscriptions', amount: 12.99, type: 'expense' },
  { id: 't031', date: '2026-11-18', desc: 'Sushi bar dinner', category: 'dining', amount: 64.8, type: 'expense' },
  { id: 't032', date: '2026-11-19', desc: 'Gas — Route 9 station', category: 'transport', amount: 38.6, type: 'expense' },
  { id: 't033', date: '2026-11-19', desc: 'Pharmacy — vitamins', category: 'health', amount: 18.25, type: 'expense' },
  { id: 't034', date: '2026-11-20', desc: 'Phone plan', category: 'utilities', amount: 45.0, type: 'expense' },
  { id: 't035', date: '2026-11-21', desc: 'GreenMart weekly shop', category: 'groceries', amount: 134.9, type: 'expense' },
  { id: 't036', date: '2026-11-21', desc: 'Board game night supplies', category: 'entertainment', amount: 28.5, type: 'expense' },
  { id: 't037', date: '2026-11-22', desc: 'Burger joint lunch', category: 'dining', amount: 33.6, type: 'expense' },
  { id: 't038', date: '2026-11-23', desc: 'Rideshare home', category: 'transport', amount: 24.5, type: 'expense' },
  { id: 't039', date: '2026-11-24', desc: 'Coffee & pastry', category: 'dining', amount: 15.9, type: 'expense' },
  { id: 't040', date: '2026-11-24', desc: 'Bookstore — two novels', category: 'shopping', amount: 22.8, type: 'expense' },
  { id: 't041', date: '2026-11-25', desc: 'GreenMart weekly shop', category: 'groceries', amount: 87.45, type: 'expense' },
  { id: 't042', date: '2026-11-25', desc: 'Postage & stationery', category: 'other', amount: 14.2, type: 'expense' },
  { id: 't043', date: '2026-11-26', desc: 'Taco truck dinner', category: 'dining', amount: 28.4, type: 'expense' },
];

// Monthly income and spending for June–October 2026; November is computed
// live from the ledger above so the trend always matches this month's figures.
export const HISTORY = [
  { month: 'Jun 2026', income: 5980, spent: 3610 },
  { month: 'Jul 2026', income: 6120, spent: 3895 },
  { month: 'Aug 2026', income: 6050, spent: 3740 },
  { month: 'Sep 2026', income: 6230, spent: 3980 },
  { month: 'Oct 2026', income: 6110, spent: 3825 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4150, note: 'Six months of essentials, for a rainy day.' },
  { id: 'g2', name: 'Summer trip to the coast', target: 2400, saved: 980, note: 'A week by the sea in July — train, stay and food.' },
  { id: 'g3', name: 'New laptop for Jordan', target: 1500, saved: 620, note: 'Replacing the one that overheats on every render.' },
];

function cloneSeed() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...BUDGETS },
    goals: SEED_GOALS.map((g) => ({ ...g })),
    monthlyIncome: MONTHLY_INCOME,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return cloneSeed();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object') return cloneSeed();
    return {
      transactions: parsed.transactions,
      budgets: { ...BUDGETS, ...(parsed.budgets || {}) },
      goals: Array.isArray(parsed.goals) ? parsed.goals : SEED_GOALS.map((g) => ({ ...g })),
      monthlyIncome: typeof parsed.monthlyIncome === 'number' ? parsed.monthlyIncome : MONTHLY_INCOME,
    };
  } catch {
    return cloneSeed();
  }
}

export function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORE_KEY);
  return cloneSeed();
}

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function pct(n) {
  return Math.round(n * 10) / 10 + '%';
}

export function monthTotals(state) {
  let income = 0;
  let spent = 0;
  const byCategory = {};
  for (const c of CATEGORIES) byCategory[c.id] = 0;
  for (const t of state.transactions) {
    if (t.type === 'income') income += t.amount;
    else {
      spent += t.amount;
      if (byCategory[t.category] !== undefined) byCategory[t.category] += t.amount;
    }
  }
  const budgetTotal = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  return { income, spent, left: income - spent, byCategory, budgetTotal, saved: income - spent };
}

export function historyWithCurrent(state) {
  const { income, spent } = monthTotals(state);
  return [...HISTORY, { month: 'Nov 2026', income, spent }];
}

export function nextId(prefix, items) {
  let n = 1;
  const ids = new Set(items.map((i) => i.id));
  while (ids.has(prefix + String(n).padStart(3, '0'))) n += 1;
  return prefix + String(n).padStart(3, '0');
}
