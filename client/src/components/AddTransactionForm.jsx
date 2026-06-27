import { useState, useEffect } from 'react';
import { todayISO } from '../utils/formatters';

const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Refund', 'Other Income'],
  expense: [
    'Housing', 'Food & Dining', 'Transportation', 'Healthcare',
    'Entertainment', 'Shopping', 'Utilities', 'Education',
    'Travel', 'Personal Care', 'Insurance', 'Savings', 'Other Expense',
  ],
};

const INITIAL_FORM = {
  type: 'expense',
  amount: '',
  description: '',
  category: 'Food & Dining',
  date: todayISO(),
  isRecurring: false,
  recurringFrequency: 'monthly',
  notes: '',
};

const AddTransactionForm = ({ onAdd, loading }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Reset category when type changes
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      category: CATEGORIES[prev.type][0],
    }));
  }, [form.type]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onAdd({
        ...form,
        amount: parseFloat(form.amount),
        recurringFrequency: form.isRecurring ? form.recurringFrequency : null,
      });
      setForm({ ...INITIAL_FORM, date: todayISO() });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card p-6">
      <h3 className="text-sm font-display font-semibold text-slate-300 mb-6">
        Add Transaction
      </h3>

      {error && (
        <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl 
                        text-rose-400 text-sm animate-fade-in">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type toggle */}
        <div className="flex gap-2">
          {['expense', 'income'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, type: t }))}
              className={`flex-1 py-2.5 text-sm font-medium rounded-xl capitalize transition-all duration-200 border
                ${form.type === t
                  ? t === 'expense'
                    ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                    : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                  : 'border-slate-700 text-slate-500 hover:text-slate-300 hover:border-slate-600'
                }`}
            >
              {t === 'expense' ? '↑ Expense' : '↓ Income'}
            </button>
          ))}
        </div>

        {/* Amount */}
        <div>
          <label className="label">Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
              $
            </span>
            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="0.00"
              className="input-field pl-8"
              step="0.01"
              min="0.01"
              required
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="label">Description</label>
          <input
            type="text"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="What was this for?"
            className="input-field"
            required
            maxLength={200}
          />
        </div>

        {/* Category */}
        <div>
          <label className="label">Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="input-field"
          >
            {CATEGORIES[form.type].map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div>
          <label className="label">Date</label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>

        {/* Recurring */}
        <div className="flex items-center gap-3 py-1">
          <input
            type="checkbox"
            name="isRecurring"
            id="isRecurring"
            checked={form.isRecurring}
            onChange={handleChange}
            className="w-4 h-4 rounded border-slate-600 bg-slate-800 
                       accent-emerald-500 cursor-pointer"
          />
          <label htmlFor="isRecurring" className="text-sm text-slate-400 cursor-pointer">
            Recurring transaction
          </label>
        </div>

        {form.isRecurring && (
          <div className="animate-fade-in">
            <label className="label">Frequency</label>
            <select
              name="recurringFrequency"
              value={form.recurringFrequency}
              onChange={handleChange}
              className="input-field"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <span className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 
                               rounded-full animate-spin" />
              Adding...
            </>
          ) : (
            '+ Add Transaction'
          )}
        </button>
      </form>
    </div>
  );
};

export default AddTransactionForm;
