import { useState } from 'react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useTransactions, useAnalytics } from '../hooks/useTransactions';
import { getInitials } from '../utils/formatters';
import StatCard from './StatCard';
import ExpensePieChart from './ExpensePieChart';
import TransactionTable from './TransactionTable';
import AddTransactionForm from './AddTransactionForm';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const now = new Date();
  const [period, setPeriod] = useState({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  });

  const { transactions, loading: txLoading, addTransaction, deleteTransaction } =
    useTransactions({ limit: 100 });

  const { analytics, loading: analyticsLoading } = useAnalytics(period.year, period.month);

  const currency = user?.currency || 'USD';
  const income = analytics?.summary?.income ?? 0;
  const expenses = analytics?.summary?.expense ?? 0;
  const balance = analytics?.balance ?? 0;
  const budget = user?.monthlyBudget ?? 0;
  const budgetUsed = budget > 0 ? Math.min((expenses / budget) * 100, 100) : 0;

  const monthLabel = format(new Date(period.year, period.month - 1), 'MMMM yyyy');

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Navbar */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-sm 
                          sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">💰</span>
            <span className="font-display font-bold text-slate-100 text-lg tracking-tight">
              Fintrack
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-slate-500 text-sm hidden sm:block font-mono">
              {monthLabel}
            </span>

            {/* User avatar */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 
                           flex items-center justify-center text-emerald-400 font-display 
                           font-bold text-sm hover:bg-emerald-500/30 transition-colors"
              >
                {getInitials(user?.username)}
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-11 w-52 card shadow-2xl shadow-slate-950/50 
                                z-50 animate-fade-in overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-800">
                    <p className="text-slate-200 text-sm font-medium truncate">
                      {user?.username}
                    </p>
                    <p className="text-slate-500 text-xs truncate">{user?.email}</p>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={logout}
                      className="w-full text-left px-3 py-2 text-sm text-rose-400 
                                 hover:bg-rose-500/10 rounded-lg transition-colors"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Page title */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-100">
              Dashboard
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Welcome back, {user?.username} 👋
            </p>
          </div>

          {/* Period nav */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 
                          rounded-xl p-1">
            <button
              onClick={() => setPeriod((p) => {
                const d = new Date(p.year, p.month - 2);
                return { year: d.getFullYear(), month: d.getMonth() + 1 };
              })}
              className="p-1.5 text-slate-500 hover:text-slate-200 hover:bg-slate-800 
                         rounded-lg transition-colors text-sm"
            >
              ‹
            </button>
            <span className="text-xs text-slate-400 font-mono px-2 min-w-[90px] text-center">
              {format(new Date(period.year, period.month - 1), 'MMM yyyy')}
            </span>
            <button
              onClick={() => setPeriod((p) => {
                const d = new Date(p.year, p.month);
                return { year: d.getFullYear(), month: d.getMonth() + 1 };
              })}
              className="p-1.5 text-slate-500 hover:text-slate-200 hover:bg-slate-800 
                         rounded-lg transition-colors text-sm"
            >
              ›
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            label="Total Income"
            amount={income}
            currency={currency}
            icon="↓"
            color="income"
            loading={analyticsLoading}
          />
          <StatCard
            label="Total Expenses"
            amount={expenses}
            currency={currency}
            icon="↑"
            color="expense"
            loading={analyticsLoading}
          />
          <StatCard
            label="Net Balance"
            amount={balance}
            currency={currency}
            icon="="
            color="balance"
            loading={analyticsLoading}
          />
        </div>

        {/* Budget progress */}
        {budget > 0 && (
          <div className="card p-5 animate-slide-up">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-slate-500 uppercase tracking-wider font-medium">
                Monthly Budget
              </span>
              <span className="text-xs font-mono text-slate-400">
                {budgetUsed.toFixed(0)}% used
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out
                  ${budgetUsed >= 90
                    ? 'bg-rose-500'
                    : budgetUsed >= 70
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                  }`}
                style={{ width: `${budgetUsed}%` }}
              />
            </div>
          </div>
        )}

        {/* Chart + Form row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ExpensePieChart
              data={analytics?.expenseByCategory || []}
              totalExpense={expenses}
              currency={currency}
              loading={analyticsLoading}
            />
          </div>
          <div>
            <AddTransactionForm onAdd={addTransaction} />
          </div>
        </div>

        {/* Transactions table */}
        <TransactionTable
          transactions={transactions}
          currency={currency}
          onDelete={deleteTransaction}
          loading={txLoading}
        />
      </main>
    </div>
  );
};

export default Dashboard;
