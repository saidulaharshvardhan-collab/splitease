
import React, { useState, useEffect, useCallback } from 'react';
import {
  listExpenses,
  addExpense,
  deleteExpense,
} from './api/expenseApi';
import './App.css';
import {
  listGroups,
  createGroup,
  addGroupMember,
} from './api/groupApi';
import {
  listGroupExpenses,
  createGroupExpense,
} from './api/groupExpenseApi';

const CATEGORIES = ['All', 'Food', 'Rent', 'Travel', 'Utilities', 'Other'];

const categoryIcons = {
  Food: '🍔',
  Rent: '🏠',
  Travel: '✈️',
  Utilities: '💡',
  Other: '📦',
};

const currency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount || 0);

function App() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [groups, setGroups] = useState([]);
  const [activeView, setActiveView] = useState('dashboard');
const [showGroupForm, setShowGroupForm] = useState(false);
const [groupName, setGroupName] = useState('');
const [memberName, setMemberName] = useState('');
const [selectedGroup, setSelectedGroup] = useState(null);
const [groupLoading, setGroupLoading] = useState(false);
const [groupExpenses, setGroupExpenses] = useState([]);
const [expenseTitle, setExpenseTitle] = useState('');
const [expenseAmount, setExpenseAmount] = useState('');
const [expensePayer, setExpensePayer] = useState('');
const [expenseCategory, setExpenseCategory] = useState('Food');


  const [form, setForm] = useState({
    title: '',
    amount: '',
    paidBy: '',
    participantsCount: '2',
    category: 'Other',
  });

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
     const data = await listExpenses('');
      setExpenses(data.expenses || []);
    } catch (err) {
      setError(err.message || 'Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, []);
  const loadGroups = async () => {
  try {
    const data = await listGroups();
    setGroups(data.groups || []);
  } catch (err) {
    setError(err.message || 'Failed to load groups');
  }
};

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);
useEffect(() => {
  loadGroups();
}, []);
  const handleInputChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('Please enter an expense title.');
      return;
    }

    if (!form.paidBy.trim()) {
      setError('Please enter who paid.');
      return;
    }

    if (!form.amount || !Number.isFinite(Number(form.amount)) ||
        Number(form.amount) <= 0) {
      setError('Enter a valid amount greater than zero.');
      return;
    }

    if (!form.participantsCount ||
        !Number.isInteger(Number(form.participantsCount)) ||
        Number(form.participantsCount) < 1) {
      setError('Participants must be at least 1.');
      return;
    }

    try {
      await addExpense({
        title: form.title.trim(),
        amount: Number(form.amount),
        paidBy: form.paidBy.trim(),
        participantsCount: Number(form.participantsCount),
        category: form.category,
      });

      setForm({
        title: '',
        amount: '',
        paidBy: '',
        participantsCount: '2',
        category: 'Other',
      });

      setShowForm(false);
      await loadExpenses();
    } catch (err) {
      setError(err.message || 'Failed to add expense');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense permanently?')) return;

    try {
      await deleteExpense(id);
      await loadExpenses();
    } catch (err) {
      setError(err.message || 'Failed to delete expense');
    }
  };
  const handleCreateGroup = async (e) => {
  e.preventDefault();

  if (!groupName.trim()) {
    setError('Enter a group name');
    return;
  }

  setGroupLoading(true);

  try {
    await createGroup({
      name: groupName.trim(),
      members: [],
    });

    setGroupName('');
    setShowGroupForm(false);
    setError('');

    await loadGroups();
  } catch (err) {
    setError(err.message || 'Could not create group');
  } finally {
    setGroupLoading(false);
  }
};

const handleAddMember = async (groupId) => {
  if (!memberName.trim()) {
    setError('Enter a member name');
    return;
  }

  try {
    const updatedGroup = await addGroupMember(
      groupId,
      memberName.trim()
    );

    setSelectedGroup(updatedGroup);
    setMemberName('');
    setError('');

    await loadGroups();
  } catch (err) {
    setError(err.message || 'Could not add member');
  }
};
const loadGroupExpenses = async (groupId) => {
  try {
    const data = await listGroupExpenses(groupId);
    setGroupExpenses(data.expenses || []);
  } catch (err) {
    setError(err.message || 'Could not load group expenses');
  }
};

const handleCreateGroupExpense = async (e) => {
  e.preventDefault();

  if (!selectedGroup || !expenseTitle.trim() || !expenseAmount || !expensePayer) {
    setError('Please fill in all expense details');
    return;
  }

  try {
    await createGroupExpense(selectedGroup._id, {
      title: expenseTitle.trim(),
      amount: Number(expenseAmount),
      paidBy: expensePayer,
      category: expenseCategory,
    });

    setExpenseTitle('');
    setExpenseAmount('');
    setExpensePayer('');
    setError('');

    await loadGroupExpenses(selectedGroup._id);
  } catch (err) {
    setError(err.message || 'Could not create group expense');
  }
};
const filteredExpenses = expenses.filter((expense) => {
  const matchesCategory =
    filter === 'All' || expense.category === filter;

  const matchesSearch =
    expense.title?.toLowerCase().includes(search.toLowerCase()) ||
    expense.paidBy?.toLowerCase().includes(search.toLowerCase());

  return matchesCategory && matchesSearch;
});
  const totalAmount = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  const averageExpense =
    expenses.length > 0 ? totalAmount / expenses.length : 0;

  const categoryTotals = CATEGORIES
    .filter((category) => category !== 'All')
    .map((category) => ({
      name: category,
      amount: expenses
        .filter((expense) => expense.category === category)
        .reduce((sum, expense) => sum + Number(expense.amount || 0), 0),
    }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const maxCategoryAmount = Math.max(
    ...categoryTotals.map((item) => item.amount),
    1
  );

  const largestCategory = categoryTotals[0];

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <span>Split<span className="brand-highlight">Ease</span></span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
         <button
  className={`nav-item ${activeView === 'dashboard' ? 'active' : ''}`}
  onClick={() => setActiveView('dashboard')}
>
  <span>▦</span> Dashboard
</button>

          <button className="nav-item" onClick={() => setShowForm(true)}>
            <span>＋</span> Add Expense
          </button>

          <button className="nav-item" onClick={() => setFilter('All')}>
            <span>▤</span> Transactions
          </button>

          <button
  className={`nav-item ${activeView === 'groups' ? 'active' : ''}`}
  onClick={() => {
    setActiveView('groups');
    setSelectedGroup(null);
    loadGroups();
  }}
>
  <span>♧</span> My Groups
</button>

          <button className="nav-item" disabled title="Coming soon">
            <span>⇄</span> Balances
            <small>SOON</small>
          </button>

          <button className="nav-item" disabled title="Coming soon">
            <span>◔</span> Analytics
            <small>SOON</small>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon">✦</div>
            <strong>Split smarter.</strong>
            <p>Keep every shared expense organized in one place.</p>
          </div>

          <div className="sidebar-footer">
            <div className="avatar">SE</div>
            <div>
              <strong>SplitEase User</strong>
              <p>Personal workspace</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Dashboard</p>
            <h1>Dashboard</h1>
          </div>

          <button
            className="primary-button"
            onClick={() => setShowForm(!showForm)}
          >
            <span>＋</span> Add Expense
          </button>
        </header>

        {error && (
          <div className="error-message">
            <span>⚠</span> {error}
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        {/* WELCOME BANNER */}
        <section className="welcome-banner">
          <div>
            <span className="welcome-tag">YOUR FINANCIAL OVERVIEW</span>
            <h2>Welcome to SplitEase 👋</h2>
            <p>Track shared expenses. Stay organized. Split fairly.</p>
          </div>
          <div className="banner-decoration">₹</div>
        </section>
        {activeView === 'groups' && (
  <section className="panel groups-panel">
    <div className="panel-heading">
      <div>
        <h3>My Groups</h3>
        <p>Manage your roommates and shared expenses.</p>
      </div>

      <button
        className="primary-button"
        onClick={() => setShowGroupForm(!showGroupForm)}
      >
        + Create Group
      </button>
    </div>

    {showGroupForm && (
      <form onSubmit={handleCreateGroup} className="group-create-form">
        <input
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          placeholder="Enter group name (e.g. Flatmates)"
        />
        <button className="primary-button" disabled={groupLoading}>
          {groupLoading ? 'Creating...' : 'Create'}
        </button>
      </form>
    )}

    {groups.length === 0 ? (
      <div className="empty-state">
        <h3>No groups yet</h3>
        <p>Create a group to start managing shared expenses.</p>
      </div>
    ) : (
      <div className="groups-grid">
        {groups.map((group) => (
          <div className="group-card" key={group._id}>
            <div className="group-card-icon">👥</div>
            <h3>{group.name}</h3>
            <p>{group.members?.length || 0} members</p>
            <button
              className="secondary-button"
            onClick={() => {
  setSelectedGroup(group);
  setMemberName('');
  loadGroupExpenses(group._id);
}}
            >
              Manage Members →
            </button>
          </div>
        ))}
      </div>
    )}

    {selectedGroup && (
      <div className="member-section">
        <div className="panel-heading">
          <div>
            <h3>{selectedGroup.name}</h3>
            <p>Group members</p>
          </div>
          <button
            className="close-button"
            onClick={() => setSelectedGroup(null)}
          >
            ×
          </button>
        </div>

        <form
          className="group-create-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleAddMember(selectedGroup._id);
          }}
        >
          <input
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            placeholder="Enter roommate's name"
          />
          <button className="primary-button">+ Add Member</button>
        </form>

        <div className="member-list">
          {selectedGroup.members?.map((member, index) => (
            <div className="member-row" key={member._id || index}>
              <div className="avatar">
                {member.name.charAt(0).toUpperCase()}
              </div>
              <div className="group-expenses-section">
  <h3>Shared Expenses</h3>

  <form onSubmit={handleCreateGroupExpense} className="group-create-form">
    <input
      value={expenseTitle}
      onChange={(e) => setExpenseTitle(e.target.value)}
      placeholder="Expense name"
      required
    />

    <input
      type="number"
      min="0.01"
      step="0.01"
      value={expenseAmount}
      onChange={(e) => setExpenseAmount(e.target.value)}
      placeholder="Amount (₹)"
      required
    />

    <select
      value={expensePayer}
      onChange={(e) => setExpensePayer(e.target.value)}
      required
    >
      <option value="">Who paid?</option>
      {selectedGroup.members?.map((member, index) => (
        <option key={member._id || index} value={member.name}>
          {member.name}
        </option>
      ))}
    </select>

    <select
      value={expenseCategory}
      onChange={(e) => setExpenseCategory(e.target.value)}
    >
      <option>Food</option>
      <option>Rent</option>
      <option>Travel</option>
      <option>Utilities</option>
      <option>Other</option>
    </select>

    <button className="primary-button" type="submit">
      Add Expense
    </button>
  </form>

  <h3>Expense History</h3>

  {groupExpenses.length === 0 ? (
    <p>No shared expenses yet.</p>
  ) : (
    groupExpenses.map((expense) => (
      <div className="member-row" key={expense._id}>
        <div>
          <strong>{expense.title}</strong>
          <p>Paid by {expense.paidBy}</p>
          <p>
            {expense.splits?.map((split) =>
              `${split.memberName}: ₹${split.share.toFixed(2)}`
            ).join(' · ')}
          </p>
        </div>
        <strong>₹{expense.amount.toFixed(2)}</strong>
      </div>
    ))
  )}
</div>
              <strong>{member.name}</strong>
            </div>
          ))}
        </div>
      </div>
    )}
  </section>
)}

        {/* SUMMARY CARDS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-top">
              <span>Total expenses</span>
              <div className="stat-icon purple">₹</div>
            </div>
            <h2>{currency(totalAmount)}</h2>
            <p>Across your recorded transactions</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Transactions</span>
              <div className="stat-icon blue">▤</div>
            </div>
            <h2>{expenses.length}</h2>
            <p>Total recorded expenses</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Average expense</span>
              <div className="stat-icon green">↗</div>
            </div>
            <h2>{currency(averageExpense)}</h2>
            <p>Average per transaction</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Top category</span>
              <div className="stat-icon orange">✦</div>
            </div>
            <h2 className="category-stat">
              {largestCategory
                ? `${categoryIcons[largestCategory.name]} ${largestCategory.name}`
                : '—'}
            </h2>
            <p>
              {largestCategory
                ? currency(largestCategory.amount)
                : 'No spending recorded yet'}
            </p>
          </div>

        </section>

        {/* FORM */}
        {showForm && (
          <section className="panel add-panel">
            <div className="panel-heading">
              <div>
                <h3>Add a new expense</h3>
                <p>Record a shared expense in your workspace.</p>
              </div>
              <button
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="expense-form">

              <div className="form-group">
                <label>Expense title</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Monthly groceries"
                />
              </div>

              <div className="form-group">
                <label>Amount (₹)</label>
                <input
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={handleInputChange}
                  placeholder="Enter amount"
                />
              </div>

              <div className="form-group">
                <label>Paid by</label>
                <input
                  name="paidBy"
                  value={form.paidBy}
                  onChange={handleInputChange}
                  placeholder="Enter person's name"
                />
              </div>

              <div className="form-group">
                <label>Participants</label>
                <input
                  name="participantsCount"
                  type="number"
                  min="1"
                  step="1"
                  value={form.participantsCount}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleInputChange}
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Save Expense →
                </button>
              </div>
            </form>
          </section>
        )}

        {/* LOWER DASHBOARD */}
        <section className="dashboard-grid">

          {/* CATEGORY ANALYTICS */}
          <div className="panel analytics-panel">
            <div className="panel-heading">
              <div>
                <h3>Spending breakdown</h3>
                <p>Where your money is going</p>
              </div>
              <span className="panel-badge">All time</span>
            </div>

            {categoryTotals.length === 0 ? (
              <div className="empty-analytics">
                <div>📊</div>
                <strong>No spending data yet</strong>
                <p>Add expenses to see your category breakdown.</p>
              </div>
            ) : (
              <div className="category-list">
                {categoryTotals.map((item) => (
                  <div className="category-row" key={item.name}>
                    <div className="category-info">
                      <span className="category-name">
                        {categoryIcons[item.name]} {item.name}
                      </span>
                      <strong>{currency(item.amount)}</strong>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${(item.amount / maxCategoryAmount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* QUICK INSIGHT */}
          <div className="panel insight-panel">
            <div className="panel-heading">
              <div>
                <h3>Quick insights</h3>
                <p>Your spending at a glance</p>
              </div>
              <span className="insight-star">✦</span>
            </div>

            <div className="insight-content">
              <div className="insight-item">
                <span>Highest spending category</span>
                <strong>
                  {largestCategory
                    ? largestCategory.name
                    : 'No data yet'}
                </strong>
              </div>

              <div className="insight-item">
                <span>Average transaction</span>
                <strong>{currency(averageExpense)}</strong>
              </div>

              <div className="insight-item">
                <span>Recorded transactions</span>
                <strong>{expenses.length}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* TRANSACTIONS */}
        <section className="panel transactions-panel">
          <div className="panel-heading transaction-heading">
            <div>
              <h3>Recent transactions</h3>
              <p>Manage and track your shared expenses.</p>
            </div>

            <div className="search-box">
              <span>⌕</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search expenses..."
              />
            </div>
          </div>

          <div className="filter-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={filter === cat ? 'filter-tab selected' : 'filter-tab'}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="loader" />
              <p>Loading your expenses...</p>
            </div>
          ) : filteredExpenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🧾</div>
              <h3>No expenses found</h3>
              <p>Try another filter or add your first expense.</p>
              <button
                className="primary-button"
                onClick={() => setShowForm(true)}
              >
                ＋ Add your first expense
              </button>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="expense-table">
                <thead>
                  <tr>
                    <th>EXPENSE</th>
                    <th>PAID BY</th>
                    <th>CATEGORY</th>
                    <th>AMOUNT</th>
                    <th>PER PERSON</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredExpenses.map((exp) => (
                    <tr key={exp._id}>
                      <td>
                        <div className="expense-title-cell">
                          <div className="expense-category-icon">
                            {categoryIcons[exp.category] || '📦'}
                          </div>
                          <strong>{exp.title}</strong>
                        </div>
                      </td>
                      <td>{exp.paidBy}</td>
                      <td>
                        <span className="category-pill">
                          {exp.category}
                        </span>
                      </td>
                      <td className="amount-cell">
                        {currency(exp.amount)}
                      </td>
                      <td>
                        {currency(
                          exp.amount / Math.max(exp.participantsCount || 1, 1)
                        )}
                      </td>
                      <td>
                        <button
                          className="delete-button"
                          onClick={() => handleDelete(exp._id)}
                          title="Delete expense"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="table-footer">
            <span>Showing {filteredExpenses.length} transactions</span>
            <strong>Total: {currency(totalAmount)}</strong>
          </div>
        </section>

        <footer className="app-footer">
          Made with care · SplitEase © 2026
        </footer>

      </main>
    </div>
  );
}

export default App;
