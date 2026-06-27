import { useState } from 'react';
import { formatCurrency, formatDate } from '../utils/formatters';

const TransactionRow = ({ transaction, currency, onDelete }) => {
  const [confirming, setConfirming] = useState(false);
  const isExpense = transaction.type === 'expense';

  return (
    <tr className="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors group">
      <td className="py-3.5 px-4">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full flex-shrink-0 
                          ${isExpense ? 'bg-rose-500' : 'bg-emerald-500'}`} />
          <div className="min-w-0">
            <p className="text-slate-200 text-sm font-medium truncate max-w-[180px]">
              {transaction.description}
            </p>
            <p className="text-slate-600 text-xs mt-0.5">{transaction.category}</p>
          </div>
        </div>
      </td>

      <td className="py-3.5 px-4 hidden sm:table-cell">
        <span className={isExpense ? 'badge-expense' : 'badge-income'}>
          {isExpense ? '↑' : '↓'} {transaction.type}
        </span>
      </td>

      <td className="py-3.5 px-4 hidden md:table-cell">
        <span className="text-slate-500 text-xs font-mono">
          {formatDate(transaction.date, 'MMM d')}
        </span>
      </td>

      {transaction.isRecurring && (
        <td className="py-3.5 px-4 hidden lg:table-cell">
          <span className="badge bg-violet-500/15 text-violet-400">
            ↻ {transaction.recurringFrequency}
          </span>
        </td>
      )}
      {!transaction.isRecurring && (
        <td className="py-3.5 px-4 hidden lg:table-cell" />
      )}

      <td className="py-3.5 px-4 text-right">
        <span
          className={`font-mono text-sm font-semibold 
                      ${isExpense ? 'text-rose-400' : 'text-emerald-400'}`}
        >
          {isExpense ? '-' : '+'}
          {formatCurrency(transaction.amount, currency)}
        </span>
      </td>

      <td className="py-3.5 px-4 text-right">
        {confirming ? (
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => onDelete(transaction._id)}
              className="text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors"
            >
              Confirm
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="text-xs text-slate-600 hover:text-slate-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-rose-400 
                       transition-all duration-200 text-xs px-2 py-1 rounded-lg 
                       hover:bg-rose-500/10"
          >
            Delete
          </button>
        )}
      </td>
    </tr>
  );
};

const TransactionTable = ({ transactions = [], currency = 'USD', onDelete, loading }) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filtered = transactions.filter((t) => {
    const matchSearch =
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || t.type === filterType;
    return matchSearch && matchType;
  });

  return (
    <div className="card overflow-hidden">
      {/* Table header controls */}
      <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <h3 className="text-sm font-display font-semibold text-slate-300 mb-3 sm:mb-0">
            Transactions
          </h3>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'income', 'expense'].map((f) => (
            <button
              key={f}
              onClick={() => setFilterType(f)}
              className={`text-xs px-3 py-1.5 rounded-lg capitalize font-medium transition-all
                ${filterType === f
                  ? 'bg-slate-700 text-slate-100'
                  : 'text-slate-500 hover:text-slate-300'
                }`}
            >
              {f}
            </button>
          ))}
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-xs bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5
                       text-slate-300 placeholder-slate-600 focus:outline-none 
                       focus:border-emerald-500/50 w-32"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto overflow-y-auto max-h-[420px] scrollbar-thin">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-slate-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-600">
            <p className="text-3xl mb-3">🔍</p>
            <p className="text-sm">
              {search || filterType !== 'all'
                ? 'No transactions match your filter.'
                : 'No transactions yet. Add your first one!'}
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800 sticky top-0 bg-slate-900 z-10">
                {['Description', 'Type', 'Date', 'Recurring', 'Amount', ''].map((h) => (
                  <th
                    key={h}
                    className={`py-2.5 px-4 text-left text-xs font-medium text-slate-600 
                                uppercase tracking-wider
                                ${h === 'Type' ? 'hidden sm:table-cell' : ''}
                                ${h === 'Date' ? 'hidden md:table-cell' : ''}
                                ${h === 'Recurring' ? 'hidden lg:table-cell' : ''}
                                ${h === 'Amount' || h === '' ? 'text-right' : ''}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <TransactionRow
                  key={t._id}
                  transaction={t}
                  currency={currency}
                  onDelete={onDelete}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer */}
      {filtered.length > 0 && (
        <div className="px-5 py-3 border-t border-slate-800 text-xs text-slate-600">
          Showing {filtered.length} of {transactions.length} transactions
        </div>
      )}
    </div>
  );
};

export default TransactionTable;
