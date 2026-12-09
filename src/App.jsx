import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // Authentication State (Persists in sessionStorage so refresh keeps you logged in)
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('is_logged_in') === 'true';
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Expense Tracker Data State
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('expense_tracker_data');
    return saved ? JSON.parse(saved) : [
      { id: 1, title: 'Monthly Salary', amount: 50000, type: 'income', category: 'Salary', date: '2026-12-01' },
      { id: 2, title: 'Apartment Rent', amount: 15000, type: 'expense', category: 'Housing', date: '2026-12-03' },
      { id: 3, title: 'Groceries & Food', amount: 3500, type: 'expense', category: 'Food', date: '2026-12-05' }
    ];
  });

  // Form & Filter States
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food');
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    localStorage.setItem('expense_tracker_data', JSON.stringify(transactions));
  }, [transactions]);

  // Login Handler
  const handleLogin = (e) => {
    e.preventDefault();
    // Hardcoded demo credentials for frontend showcase
    if (username === 'admin' && password === '1234') {
      setIsAuthenticated(true);
      sessionStorage.setItem('is_logged_in', 'true');
      setLoginError('');
    } else {
      setLoginError('Invalid credentials! Use admin / 1234 or click Demo Login.');
    }
  };

  // One-Click Demo Login for Recruiters/HR
  const handleDemoLogin = () => {
    setUsername('admin');
    setPassword('1234');
    setIsAuthenticated(true);
    sessionStorage.setItem('is_logged_in', 'true');
    setLoginError('');
  };

  // Logout Handler
  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('is_logged_in');
    setUsername('');
    setPassword('');
  };

  // Calculations
  const totalIncome = transactions
    .filter(item => item.type === 'income')
    .reduce((acc, item) => acc + item.amount, 0);

  const totalExpense = transactions
    .filter(item => item.type === 'expense')
    .reduce((acc, item) => acc + item.amount, 0);

  const balance = totalIncome - totalExpense;

  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!title.trim() || !amount || Number(amount) <= 0) {
      alert('Please enter a valid title and positive amount.');
      return;
    }

    const newTransaction = {
      id: Date.now(),
      title: title.trim(),
      amount: Number(amount),
      type,
      category,
      date: new Date().toISOString().split('T')[0]
    };

    setTransactions([newTransaction, ...transactions]);
    setTitle('');
    setAmount('');
  };

  const handleDelete = (id) => {
    setTransactions(transactions.filter(item => item.id !== id));
  };

  const filteredTransactions = transactions.filter(item => {
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  // CONDITIONAL RENDERING: Show Login Screen if NOT authenticated
  if (!isAuthenticated) {
    return (
      <div className="login-wrapper">
        <div className="login-box">
          <h2>Finance Tracker Lock</h2>
          <p className="login-subtitle">Sign in to access your dashboard</p>
          
          {loginError && <div className="error-msg">{loginError}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Username</label>
              <input 
                type="text" 
                placeholder="Enter 'admin'" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                placeholder="Enter '1234'" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-submit">Unlock Dashboard</button>
          </form>

          <button type="button" className="demo-btn" onClick={handleDemoLogin}>
            One-Click Demo Login (For Recruiters)
          </button>
        </div>
      </div>
    );
  }

  // Show Dashboard if authenticated
  return (
    <div className="container">
      <header>
        <div className="header-top">
          <h1>Personal Finance Tracker</h1>
          <button className="logout-btn" onClick={handleLogout}>Lock / Logout</button>
        </div>
        <p style={{ textAlign: 'left', color: '#64748b' }}>Welcome back, Admin</p>
      </header>

      <div className="summary-grid">
        <div className="card">
          <h3>Current Balance</h3>
          <p className="balance">₹{balance.toLocaleString('en-IN')}</p>
        </div>
        <div className="card">
          <h3>Total Income</h3>
          <p className="income">+₹{totalIncome.toLocaleString('en-IN')}</p>
        </div>
        <div className="card">
          <h3>Total Expenses</h3>
          <p className="expense">-₹{totalExpense.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="main-content">
        <div className="form-box">
          <h2>Add New Transaction</h2>
          <form onSubmit={handleAddTransaction}>
            <div className="form-group">
              <label>Transaction Title</label>
              <input 
                type="text" 
                placeholder="e.g., Freelance Work, Dinner" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input 
                type="number" 
                placeholder="Enter amount" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="expense">Expense (-)</option>
                <option value="income">Income (+)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Food">Food & Dining</option>
                <option value="Housing">Housing & Rent</option>
                <option value="Transport">Transport</option>
                <option value="Utilities">Utilities & Bills</option>
                <option value="Salary">Salary / Business</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <button type="submit" className="btn-submit">Add Transaction</button>
          </form>
        </div>

        <div className="history-box">
          <h2>Transaction History</h2>
          
          <div className="filter-bar">
            <input 
              type="text" 
              placeholder="Search title or category..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select 
              style={{ width: '150px' }} 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <ul className="transaction-list">
            {filteredTransactions.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#64748b', marginTop: '20px' }}>
                No transactions found.
              </p>
            ) : (
              filteredTransactions.map((item) => (
                <li key={item.id} className={`transaction-item ${item.type === 'income' ? 'plus' : 'minus'}`}>
                  <div className="item-info">
                    <strong>{item.title}</strong>
                    <span>{item.category} • {item.date}</span>
                  </div>
                  <div className="item-actions">
                    <strong className={item.type === 'income' ? 'income' : 'expense'}>
                      {item.type === 'income' ? '+' : '-'}₹{item.amount.toLocaleString('en-IN')}
                    </strong>
                    <button className="delete-btn" onClick={() => handleDelete(item.id)}>X</button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
