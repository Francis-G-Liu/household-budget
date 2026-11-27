// Hearth: a household budget site. One page, hash routes, no network.
// Every view reads from the ledger in data.js and writes edits back through
// the store, so the dashboard, the lists and the charts always agree.

import {
  STORE_KEY, HOUSEHOLD, CATEGORIES, BUDGETS, SEED_TRANSACTIONS, SEED_GOALS,
  loadState, saveState, resetState, categoryOf, money, money0, pct,
  monthTotals, historyWithCurrent, nextId,
} from './data.js';
import { drawDonut, drawBars, drawTrend } from './charts.js';

let state = loadState();
let editingId = null;
let txFilter = { category: 'all', query: '', type: 'all' };
let toastTimer = null;

const root = document.getElementById('view');
const navLinks = [...document.querySelectorAll('[data-route]')];

function showToast(text) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0] || 'dashboard';
}

function nav(active) {
  for (const a of navLinks) a.classList.toggle('active', a.dataset.route === active);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function dot(cat) {
  const c = categoryOf(cat);
  return '<span class="dot" style="background:' + c.color + '"></span>';
}

function txRow(t) {
  const c = categoryOf(t.category);
  const sign = t.type === 'income' ? '+' : '−';
  return '<li class="tx" data-id="' + t.id + '">' +
    '<span class="tx-date">' + fmtDate(t.date) + '</span>' +
    '<span class="tx-desc">' + esc(t.desc) + '</span>' +
    '<span class="tx-cat">' + dot(t.category) + esc(c.label) + '</span>' +
    '<span class="tx-amt ' + t.type + '">' + sign + money(t.amount) + '</span>' +
    '<span class="tx-actions"><button type="button" data-edit="' + t.id + '">Edit</button>' +
    '<button type="button" data-del="' + t.id + '">Delete</button></span></li>';
}

function insights() {
  const { income, spent, byCategory } = monthTotals(state);
  const out = [];
  for (const c of CATEGORIES) {
    const limit = state.budgets[c.id];
    const s = byCategory[c.id];
    if (s > limit) out.push({ kind: 'over', text: c.label + ' is ' + money(s - limit) + ' over its ' + money(limit) + ' budget.' });
  }
  const top = [...CATEGORIES].sort((a, b) => byCategory[b.id] - byCategory[a.id])[0];
  out.push({ kind: 'info', text: 'Biggest spend so far: ' + top.label + ' at ' + money(byCategory[top.id]) + '.' });
  const now = new Date();
  const inMonth = now.getFullYear() === 2026 && now.getMonth() === 10;
  const daysLeft = inMonth ? 30 - now.getDate() : 0;
  const left = income - spent;
  if (daysLeft > 0) {
    out.push({ kind: 'info', text: daysLeft + ' days left in November — about ' + money(left / daysLeft) + ' a day to stay on plan.' });
  } else {
    out.push({ kind: 'info', text: 'November is closed: ' + money(left) + ' stayed unspent, a ' + pct((left / income) * 100) + ' savings rate.' });
  }
  const under = Object.values(state.budgets).reduce((a, b) => a + b, 0) - spent;
  if (under >= 0) out.push({ kind: 'good', text: 'You are ' + money(under) + ' under the total monthly budget.' });
  return out;
}

// ---------- Dashboard ----------

function viewDashboard() {
  const t = monthTotals(state);
  const saved = t.left;
  const rate = t.income > 0 ? (saved / t.income) * 100 : 0;
  const budgetUsed = t.budgetTotal > 0 ? (t.spent / t.budgetTotal) * 100 : 0;
  const slices = CATEGORIES.map((c) => ({ label: c.label, value: t.byCategory[c.id], color: c.color })).filter((s) => s.value > 0);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const topCats = [...CATEGORIES].sort((a, b) => t.byCategory[b.id] - t.byCategory[a.id]).slice(0, 5);
  const goalsDone = state.goals.filter((g) => g.saved >= g.target).length;
  root.innerHTML =
    '<section class="hero"><div><p class="eyebrow">' + esc(HOUSEHOLD.monthLabel) + ' · ' + esc(HOUSEHOLD.name) + '</p>' +
    '<h1>November at a glance</h1>' +
    '<p class="lede">Income, spending and savings for the whole household, kept in one place and always up to date.</p></div>' +
    '<div class="hero-card"><span class="hero-label">Left to spend</span><strong>' + money(t.left) + '</strong>' +
    '<span class="hero-sub">of ' + money(t.income) + ' coming in</span></div></section>' +
    '<section class="cards">' +
    card('Income', money(t.income), 'Maya’s salary plus Jordan’s freelance') +
    card('Spent', money(t.spent), money0(t.budgetTotal) + ' budgeted for the month') +
    card('Saved', money(saved), pct(rate) + ' savings rate') +
    card('Budget used', pct(budgetUsed), goalsDone + ' of ' + state.goals.length + ' savings goals reached') +
    '</section>' +
    '<section class="grid-two">' +
    '<div class="panel"><h2>Where the money went</h2>' +
    '<div class="donut-wrap"><canvas id="donut" aria-label="Spending by category chart"></canvas>' +
    '<ul class="legend">' + slices.map((s) => '<li><span class="dot" style="background:' + s.color + '"></span>' + esc(s.label) + ' <b>' + money(s.value) + '</b></li>').join('') + '</ul></div></div>' +
    '<div class="panel"><h2>Budget check</h2><p class="muted">Top spending against each category’s monthly limit.</p>' +
    '<ul class="budget-list">' + topCats.map((c) => {
      const s = t.byCategory[c.id];
      const limit = state.budgets[c.id];
      const over = s > limit;
      const frac = Math.min(100, (s / limit) * 100);
      return '<li><div class="bl-top"><span>' + dot(c.id) + esc(c.label) + '</span><span class="' + (over ? 'over' : '') + '">' + money(s) + ' / ' + money(limit) + '</span></div>' +
        '<div class="bar"><span style="width:' + frac + '%;background:' + c.color + '"></span></div></li>';
    }).join('') + '</ul>' +
    '<p class="link-row"><a href="#/categories">See all budgets →</a></p></div></section>' +
    '<section class="grid-two">' +
    '<div class="panel"><h2>Six-month trend</h2><p class="muted">Income against spending, June to November.</p>' +
    '<canvas id="trend" class="wide-chart" aria-label="Income and spending trend chart"></canvas></div>' +
    '<div class="panel"><h2>Notes for this month</h2><ul class="notes">' +
    insights().map((i) => '<li class="' + i.kind + '">' + esc(i.text) + '</li>').join('') + '</ul>' +
    '<h3 class="sub">Savings goals</h3><ul class="goal-mini">' + state.goals.map((g) =>
      '<li><span>' + esc(g.name) + '</span><b>' + money(g.saved) + ' / ' + money(g.target) + '</b></li>').join('') + '</ul>' +
    '<p class="link-row"><a href="#/goals">Open savings goals →</a></p></div></section>' +
    '<section class="panel"><h2>Recent transactions</h2><ul class="tx-list">' + recent.map(txRow).join('') + '</ul>' +
    '<p class="link-row"><a href="#/transactions">All transactions →</a></p></section>';
  const donut = document.getElementById('donut');
  drawDonut(donut, slices, 'Spent in Nov', money0(t.spent));
  const trend = document.getElementById('trend');
  drawTrend(trend, historyWithCurrent(state), trend.clientWidth || 560);
}

function card(label, value, sub) {
  return '<div class="stat"><span class="stat-label">' + label + '</span><strong>' + value + '</strong><span class="stat-sub">' + esc(sub) + '</span></div>';
}

// ---------- Transactions ----------

function filteredTx() {
  return [...state.transactions]
    .filter((t) => (txFilter.category === 'all' || t.category === txFilter.category))
    .filter((t) => (txFilter.type === 'all' || t.type === txFilter.type))
    .filter((t) => !txFilter.query || t.desc.toLowerCase().includes(txFilter.query.toLowerCase()))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function txFormHTML() {
  const e = editingId ? state.transactions.find((t) => t.id === editingId) : null;
  const catOptions = CATEGORIES.map((c) =>
    '<option value="' + c.id + '"' + (e && e.category === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>').join('');
  return '<form id="tx-form" class="form-card"><h3>' + (e ? 'Edit transaction' : 'Add a transaction') + '</h3>' +
    '<div class="form-grid">' +
    '<label>Date<input type="date" name="date" required value="' + (e ? e.date : '2026-11-27') + '" min="2026-11-01" max="2026-11-30"></label>' +
    '<label>Description<input type="text" name="desc" required maxlength="80" placeholder="What was it for?" value="' + (e ? esc(e.desc) : '') + '"></label>' +
    '<label>Category<select name="category">' + catOptions + '</select></label>' +
    '<label>Amount ($) <input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00" value="' + (e ? e.amount : '') + '"></label>' +
    '<label>Type<select name="type"><option value="expense"' + (e && e.type === 'income' ? '' : ' selected') + '>Expense</option>' +
    '<option value="income"' + (e && e.type === 'income' ? ' selected' : '') + '>Income</option></select></label>' +
    '</div><div class="form-actions"><button type="submit" class="btn">' + (e ? 'Save changes' : 'Add transaction') + '</button>' +
    (e ? '<button type="button" class="btn ghost" id="cancel-edit">Cancel</button>' : '') + '</div></form>';
}

function viewTransactions() {
  const list = filteredTx();
  const t = monthTotals(state);
  const shownSpent = list.filter((x) => x.type === 'expense').reduce((a, x) => a + x.amount, 0);
  const shownIncome = list.filter((x) => x.type === 'income').reduce((a, x) => a + x.amount, 0);
  root.innerHTML =
    '<section class="page-head"><div><p class="eyebrow">November 2026</p><h1>Transactions</h1>' +
    '<p class="lede">Every dollar in and out, ' + state.transactions.length + ' entries this month.</p></div>' +
    '<div class="hero-card"><span class="hero-label">Showing</span><strong>' + money(shownIncome - shownSpent) + '</strong><span class="hero-sub">' + money(shownIncome) + ' in · ' + money(shownSpent) + ' out</span></div></section>' +
    '<section class="panel"><div class="filters">' +
    '<label>Category <select id="f-cat"><option value="all">All categories</option>' +
    CATEGORIES.map((c) => '<option value="' + c.id + '"' + (txFilter.category === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>').join('') + '</select></label>' +
    '<label>Type <select id="f-type"><option value="all">All</option><option value="expense"' + (txFilter.type === 'expense' ? ' selected' : '') + '>Expenses</option><option value="income"' + (txFilter.type === 'income' ? ' selected' : '') + '>Income</option></select></label>' +
    '<label>Search <input type="search" id="f-q" placeholder="Search descriptions" value="' + esc(txFilter.query) + '"></label>' +
    '</div>' +
    (list.length ? '<ul class="tx-list">' + list.map(txRow).join('') + '</ul>' : '<p class="empty">No transactions match these filters. <button type="button" class="linklike" id="clear-filters">Clear filters</button></p>') +
    '</section>' + txFormHTML();
  bindTxList();
}

function bindTxList() {
  const cat = document.getElementById('f-cat');
  const type = document.getElementById('f-type');
  const q = document.getElementById('f-q');
  if (cat) cat.addEventListener('change', () => { txFilter.category = cat.value; render(); });
  if (type) type.addEventListener('change', () => { txFilter.type = type.value; render(); });
  let qTimer = null;
  if (q) q.addEventListener('input', () => {
    // Debounce so typing does not re-render (and steal focus) per keystroke.
    clearTimeout(qTimer);
    qTimer = setTimeout(() => {
      txFilter.query = q.value;
      render();
      const again = document.getElementById('f-q');
      if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
    }, 250);
  });
  const clear = document.getElementById('clear-filters');
  if (clear) clear.addEventListener('click', () => { txFilter = { category: 'all', query: '', type: 'all' }; render(); });
  bindTxForm();
  root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    editingId = b.dataset.edit;
    render();
    document.getElementById('tx-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
  root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    const tx = state.transactions.find((x) => x.id === b.dataset.del);
    if (tx && confirm('Delete "' + tx.desc + '" (' + money(tx.amount) + ')?')) {
      state.transactions = state.transactions.filter((x) => x.id !== tx.id);
      saveState(state);
      showToast('Transaction deleted.');
      render();
    }
  }));
}

function bindTxForm() {
  const form = document.getElementById('tx-form');
  if (!form) return;
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    const amount = Math.round(parseFloat(fd.get('amount')) * 100) / 100;
    const desc = String(fd.get('desc')).trim();
    if (!desc || !(amount > 0)) { showToast('Add a description and an amount over $0.'); return; }
    const values = {
      date: String(fd.get('date')),
      desc,
      category: String(fd.get('category')),
      amount,
      type: String(fd.get('type')),
    };
    if (editingId) {
      const tx = state.transactions.find((x) => x.id === editingId);
      Object.assign(tx, values);
      showToast('Transaction updated.');
      editingId = null;
    } else {
      state.transactions.push({ id: nextId('t', state.transactions), ...values });
      showToast('Transaction added.');
    }
    saveState(state);
    render();
  });
  const cancel = document.getElementById('cancel-edit');
  if (cancel) cancel.addEventListener('click', () => { editingId = null; render(); });
}

// ---------- Categories ----------

function viewCategories() {
  const t = monthTotals(state);
  const rows = [...CATEGORIES].sort((a, b) => t.byCategory[b.id] - t.byCategory[a.id]);
  root.innerHTML =
    '<section class="page-head"><div><p class="eyebrow">November 2026</p><h1>Budgets by category</h1>' +
    '<p class="lede">Each category’s monthly limit against what the household actually spent. ' + money(t.spent) + ' of ' + money(t.budgetTotal) + ' budgeted in total.</p></div>' +
    '<div class="hero-card"><span class="hero-label">Under budget by</span><strong>' + money(t.budgetTotal - t.spent) + '</strong><span class="hero-sub">' + pct((t.spent / t.budgetTotal) * 100) + ' of the plan used</span></div></section>' +
    '<section class="panel"><h2>Spending vs limit</h2>' +
    '<canvas id="catbars" class="wide-chart tall" aria-label="Spending versus budget by category"></canvas></section>' +
    '<section class="cat-grid">' + rows.map((c) => {
      const s = t.byCategory[c.id];
      const limit = state.budgets[c.id];
      const over = s > limit;
      const count = state.transactions.filter((x) => x.category === c.id && x.type === 'expense').length;
      const frac = Math.min(100, (s / limit) * 100);
      return '<article class="cat-card"><div class="cat-head"><span>' + dot(c.id) + '<b>' + esc(c.label) + '</b></span>' +
        '<span class="cat-count">' + count + ' purchases</span></div>' +
        '<p class="cat-amounts"><strong>' + money(s) + '</strong> of ' + money(limit) + '</p>' +
        '<div class="bar"><span style="width:' + frac + '%;background:' + c.color + '"></span></div>' +
        '<p class="cat-status ' + (over ? 'over' : 'ok') + '">' + (over ? money(s - limit) + ' over budget' : money(limit - s) + ' left') + '</p>' +
        '<p class="link-row"><a href="#/transactions" data-jump-cat="' + c.id + '">View transactions →</a></p></article>';
    }).join('') + '</section>';
  const bars = document.getElementById('catbars');
  drawBars(bars, rows.map((c) => ({
    label: c.label, value: t.byCategory[c.id], max: Math.max(state.budgets[c.id], t.byCategory[c.id]),
    color: c.color, over: t.byCategory[c.id] > state.budgets[c.id],
    valueText: money(t.byCategory[c.id]) + ' / ' + money(state.budgets[c.id]),
  })), bars.clientWidth || 560);
  root.querySelectorAll('[data-jump-cat]').forEach((a) => a.addEventListener('click', () => {
    txFilter = { category: a.dataset.jumpCat, query: '', type: 'all' };
  }));
}

// ---------- Goals ----------

function viewGoals() {
  const t = monthTotals(state);
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  root.innerHTML =
    '<section class="page-head"><div><p class="eyebrow">Saving for what matters</p><h1>Savings goals</h1>' +
    '<p class="lede">Money set aside on purpose, separate from the month’s spending.</p></div>' +
    '<div class="hero-card"><span class="hero-label">Saved toward goals</span><strong>' + money(totalSaved) + '</strong><span class="hero-sub">of ' + money(totalTarget) + ' in targets</span></div></section>' +
    '<section class="cat-grid">' + state.goals.map((g) => {
      const frac = Math.min(100, (g.saved / g.target) * 100);
      const done = g.saved >= g.target;
      return '<article class="cat-card goal-card"><div class="cat-head"><b>' + esc(g.name) + '</b><span class="cat-count">' + pct(frac) + '</span></div>' +
        '<p class="muted">' + esc(g.note) + '</p>' +
        '<p class="cat-amounts"><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + '</p>' +
        '<div class="bar"><span style="width:' + frac + '%;background:#7a9b76"></span></div>' +
        '<p class="cat-status ' + (done ? 'ok' : '') + '">' + (done ? 'Reached — well done!' : money(g.target - g.saved) + ' to go') + '</p>' +
        '<form class="add-funds" data-goal="' + g.id + '"><label>Add funds $<input type="number" name="amount" min="1" step="1" required placeholder="50"></label>' +
        '<button type="submit" class="btn small">Add</button></form></article>';
    }).join('') + '</section>' +
    '<section class="panel"><h2>Start a new goal</h2><form id="goal-form" class="form-card"><div class="form-grid">' +
    '<label>Goal name<input type="text" name="name" required maxlength="60" placeholder="e.g. Holiday gifts"></label>' +
    '<label>Target ($) <input type="number" name="target" required min="1" step="1" placeholder="500"></label>' +
    '<label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0"></label>' +
    '<label>Why this goal?<input type="text" name="note" maxlength="120" placeholder="One short sentence"></label>' +
    '</div><div class="form-actions"><button type="submit" class="btn">Create goal</button></div></form>' +
    '<p class="muted">Tip: this month’s unspent ' + money(t.left) + ' is available to move into a goal.</p></section>';
  root.querySelectorAll('.add-funds').forEach((f) => f.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const amount = Math.round(parseFloat(new FormData(f).get('amount')) * 100) / 100;
    if (!(amount > 0)) { showToast('Enter an amount over $0.'); return; }
    const g = state.goals.find((x) => x.id === f.dataset.goal);
    g.saved = Math.round((g.saved + amount) * 100) / 100;
    saveState(state);
    showToast(money(amount) + ' added to ' + g.name + '.');
    render();
  }));
  document.getElementById('goal-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const name = String(fd.get('name')).trim();
    const target = Math.round(parseFloat(fd.get('target')) * 100) / 100;
    const saved = Math.round(parseFloat(fd.get('saved') || '0') * 100) / 100;
    if (!name || !(target > 0)) { showToast('Give the goal a name and a target over $0.'); return; }
    state.goals.push({ id: nextId('g', state.goals), name, target, saved, note: String(fd.get('note') || '').trim() || 'A new goal for the household.' });
    saveState(state);
    showToast('Goal "' + name + '" created.');
    render();
  });
}

// ---------- Settings ----------

function viewSettings() {
  root.innerHTML =
    '<section class="page-head"><div><p class="eyebrow">Household settings</p><h1>Budget &amp; settings</h1>' +
    '<p class="lede">Monthly income and the spending limit for each category. Changes save for this browser only.</p></div></section>' +
    '<section class="panel"><h2>Monthly plan</h2><form id="settings-form" class="form-card">' +
    '<label class="wide-label">Monthly income ($) <input type="number" name="income" min="0" step="1" required value="' + state.monthlyIncome + '"></label>' +
    '<div class="form-grid">' + CATEGORIES.map((c) =>
      '<label>' + esc(c.label) + ' limit ($)<input type="number" name="budget-' + c.id + '" min="0" step="1" required value="' + state.budgets[c.id] + '"></label>').join('') + '</div>' +
    '<div class="form-actions"><button type="submit" class="btn">Save plan</button>' +
    '<button type="button" class="btn ghost" id="reset-data">Reset demo data</button></div></form></section>' +
    '<section class="panel"><h2>About this site</h2>' +
    '<p>Hearth keeps one household’s budget in the browser: the ledger lives in this browser’s local storage, nothing is sent anywhere, and the site loads no files from the internet. It was built for ' + esc(HOUSEHOLD.name) + ' — ' + HOUSEHOLD.members.join(' and ') + ' — for ' + esc(HOUSEHOLD.monthLabel) + '.</p>' +
    '<p class="muted">How it works: add transactions on the Transactions page and the dashboard, category bars and trend chart all update. Set a category limit here and the budget bars move with it. Goals track money set aside on purpose.</p></section>';
  document.getElementById('settings-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    state.monthlyIncome = Math.round(parseFloat(fd.get('income')) * 100) / 100;
    for (const c of CATEGORIES) {
      const v = parseFloat(fd.get('budget-' + c.id));
      if (!Number.isNaN(v) && v >= 0) state.budgets[c.id] = Math.round(v * 100) / 100;
    }
    saveState(state);
    showToast('Plan saved.');
    render();
  });
  document.getElementById('reset-data').addEventListener('click', () => {
    if (confirm('Reset everything back to the November demo data? Your edits will be lost.')) {
      state = resetState();
      editingId = null;
      txFilter = { category: 'all', query: '', type: 'all' };
      showToast('Demo data restored.');
      render();
    }
  });
}

// ---------- Router ----------

function render() {
  const r = route();
  nav(r);
  if (r === 'transactions') viewTransactions();
  else if (r === 'categories') viewCategories();
  else if (r === 'goals') viewGoals();
  else if (r === 'settings') viewSettings();
  else viewDashboard();
  window.scrollTo(0, 0);
}

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (route() === 'dashboard' || route() === 'categories') render(); }, 250);
});
window.addEventListener('hashchange', render);
render();
