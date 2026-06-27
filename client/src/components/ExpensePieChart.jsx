import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { CHART_COLORS, formatCurrency } from '../utils/formatters';

const CustomTooltip = ({ active, payload, currency }) => {
  if (active && payload && payload.length) {
    const { category, total } = payload[0].payload;
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">{category}</p>
        <p className="text-slate-100 font-display font-bold text-base">
          {formatCurrency(total, currency)}
        </p>
        <p className="text-slate-500 text-xs mt-0.5">
          {payload[0].payload.percent?.toFixed(1)}% of expenses
        </p>
      </div>
    );
  }
  return null;
};

const CustomLegend = ({ payload, totalExpense, currency }) => (
  <div className="mt-4 space-y-2 max-h-48 overflow-y-auto scrollbar-thin pr-1">
    {payload?.map((entry, i) => {
      const pct = totalExpense > 0
        ? ((entry.payload.total / totalExpense) * 100).toFixed(1)
        : 0;
      return (
        <div key={i} className="flex items-center justify-between gap-3 group">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-slate-400 text-xs truncate group-hover:text-slate-200 
                             transition-colors">
              {entry.value}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-slate-500 text-xs">{pct}%</span>
            <span className="text-slate-300 text-xs font-mono font-medium">
              {formatCurrency(entry.payload.total, currency)}
            </span>
          </div>
        </div>
      );
    })}
  </div>
);

const ExpensePieChart = ({ data = [], totalExpense = 0, currency = 'USD', loading }) => {
  if (loading) {
    return (
      <div className="card p-6">
        <div className="h-5 w-32 bg-slate-800 rounded animate-pulse mb-6" />
        <div className="w-48 h-48 rounded-full bg-slate-800 animate-pulse mx-auto" />
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="card p-6">
        <h3 className="text-sm font-display font-semibold text-slate-300 mb-6">
          Expense Breakdown
        </h3>
        <div className="flex flex-col items-center justify-center h-48 text-slate-600">
          <span className="text-4xl mb-3">📊</span>
          <p className="text-sm">No expense data this month</p>
        </div>
      </div>
    );
  }

  // Enrich with percentage
  const enriched = data.map((d) => ({
    ...d,
    name: d.category,
    value: d.total,
    percent: totalExpense > 0 ? (d.total / totalExpense) * 100 : 0,
  }));

  return (
    <div className="card p-6">
      <h3 className="text-sm font-display font-semibold text-slate-300 mb-2">
        Expense Breakdown
      </h3>
      <p className="text-xs text-slate-600 mb-5">Current month by category</p>

      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={enriched}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={2}
            dataKey="value"
            stroke="none"
          >
            {enriched.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
                opacity={0.9}
              />
            ))}
          </Pie>
          <Tooltip
            content={<CustomTooltip currency={currency} />}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Center label */}
      <div className="text-center -mt-4 mb-4">
        <p className="text-xs text-slate-600 uppercase tracking-wider">Total</p>
        <p className="text-lg font-display font-bold text-rose-400">
          {formatCurrency(totalExpense, currency)}
        </p>
      </div>

      <CustomLegend
        payload={enriched.map((d, i) => ({
          value: d.category,
          color: CHART_COLORS[i % CHART_COLORS.length],
          payload: d,
        }))}
        totalExpense={totalExpense}
        currency={currency}
      />
    </div>
  );
};

export default ExpensePieChart;
