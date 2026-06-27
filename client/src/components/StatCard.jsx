import { formatCurrency } from '../utils/formatters';

const StatCard = ({ label, amount, currency = 'USD', icon, trend, color = 'default', loading }) => {
  const colorMap = {
    income: 'text-emerald-400',
    expense: 'text-rose-400',
    balance: 'text-blue-400',
    default: 'text-slate-100',
  };

  const bgMap = {
    income: 'bg-emerald-500/10 border-emerald-500/20',
    expense: 'bg-rose-500/10 border-rose-500/20',
    balance: 'bg-blue-500/10 border-blue-500/20',
    default: 'bg-slate-800/50 border-slate-700/50',
  };

  if (loading) {
    return (
      <div className="stat-card">
        <div className="h-4 w-20 bg-slate-800 rounded animate-pulse" />
        <div className="h-8 w-32 bg-slate-800 rounded animate-pulse mt-1" />
      </div>
    );
  }

  return (
    <div className="stat-card">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">
          {label}
        </span>
        {icon && (
          <span className={`text-lg p-2 rounded-xl border ${bgMap[color]}`}>
            {icon}
          </span>
        )}
      </div>

      <div className={`text-2xl font-display font-bold tracking-tight ${colorMap[color]}`}>
        {formatCurrency(amount, currency)}
      </div>

      {trend !== undefined && (
        <div className={`text-xs font-medium ${trend >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(1)}% vs last month
        </div>
      )}
    </div>
  );
};

export default StatCard;
