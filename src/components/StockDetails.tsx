import { TrendingUp, TrendingDown, BarChart3, DollarSign, Activity, Target } from 'lucide-react';
import type { StockInfo } from '@/data/stockData';

interface Props {
  stock: StockInfo;
}

export function StockDetails({ stock }: Props) {
  const isUp = stock.change >= 0;
  const lastCandle = stock.data[stock.data.length - 1];
  const prevCandle = stock.data[stock.data.length - 2];
  const dailyChange = lastCandle.close - prevCandle.close;
  const dailyChangePct = (dailyChange / prevCandle.close) * 100;
  const isDailyUp = dailyChange >= 0;

  // Mini sparkline
  const last30 = stock.data.slice(-30).map((d) => d.close);
  const sparkMin = Math.min(...last30);
  const sparkMax = Math.max(...last30);
  const sparkRange = sparkMax - sparkMin || 1;
  const sparkPoints = last30
    .map((v, i) => {
      const x = (i / (last30.length - 1)) * 120;
      const y = 30 - ((v - sparkMin) / sparkRange) * 28;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700/50 p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{stock.symbol}</h1>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                isUp ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
              }`}
            >
              {isUp ? '▲' : '▼'} {isUp ? '+' : ''}
              {stock.changePercent.toFixed(2)}%
            </span>
          </div>
          <p className="text-gray-400 text-sm mt-0.5">{stock.name}</p>
        </div>
        <svg viewBox="0 0 120 30" className="w-28 h-8">
          <polyline
            fill="none"
            stroke={isUp ? '#10B981' : '#EF4444'}
            strokeWidth={1.5}
            points={sparkPoints}
          />
        </svg>
      </div>

      {/* Price */}
      <div className="mb-5">
        <div className="text-3xl font-bold text-white">${stock.price.toFixed(2)}</div>
        <div className="flex items-center gap-2 mt-1">
          {isDailyUp ? (
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          ) : (
            <TrendingDown className="w-4 h-4 text-red-400" />
          )}
          <span
            className={`text-sm font-medium ${isDailyUp ? 'text-emerald-400' : 'text-red-400'}`}
          >
            {isDailyUp ? '+' : ''}
            {dailyChange.toFixed(2)} ({isDailyUp ? '+' : ''}
            {dailyChangePct.toFixed(2)}%) today
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={<DollarSign className="w-4 h-4" />}
          label="Market Cap"
          value={stock.marketCap}
          color="blue"
        />
        <StatCard
          icon={<BarChart3 className="w-4 h-4" />}
          label="P/E Ratio"
          value={stock.pe.toFixed(1)}
          color="purple"
        />
        <StatCard
          icon={<TrendingUp className="w-4 h-4" />}
          label="52W High"
          value={`$${stock.high52w.toFixed(2)}`}
          color="emerald"
        />
        <StatCard
          icon={<TrendingDown className="w-4 h-4" />}
          label="52W Low"
          value={`$${stock.low52w.toFixed(2)}`}
          color="red"
        />
        <StatCard
          icon={<Activity className="w-4 h-4" />}
          label="Volume"
          value={`${(lastCandle.volume / 1_000_000).toFixed(1)}M`}
          color="cyan"
        />
        <StatCard
          icon={<Target className="w-4 h-4" />}
          label="Open"
          value={`$${lastCandle.open.toFixed(2)}`}
          color="amber"
        />
      </div>

      {/* 52-week range bar */}
      <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
        <div className="flex justify-between text-xs text-gray-400 mb-2">
          <span>52W Low</span>
          <span className="text-gray-300 font-medium">52-Week Range</span>
          <span>52W High</span>
        </div>
        <div className="relative h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full bg-gradient-to-r from-red-500 via-yellow-500 to-emerald-500 rounded-full"
            style={{ width: '100%' }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full border-2 border-blue-500 shadow-lg"
            style={{
              left: `${((stock.price - stock.low52w) / (stock.high52w - stock.low52w)) * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        </div>
        <div className="flex justify-between text-xs mt-1">
          <span className="text-red-400">${stock.low52w.toFixed(2)}</span>
          <span className="text-emerald-400">${stock.high52w.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-500/10 text-blue-400',
    purple: 'bg-purple-500/10 text-purple-400',
    emerald: 'bg-emerald-500/10 text-emerald-400',
    red: 'bg-red-500/10 text-red-400',
    cyan: 'bg-cyan-500/10 text-cyan-400',
    amber: 'bg-amber-500/10 text-amber-400',
  };

  return (
    <div className="bg-gray-800/40 rounded-lg p-3 flex items-center gap-3">
      <div className={`p-1.5 rounded-md ${colorClasses[color] || colorClasses.blue}`}>{icon}</div>
      <div>
        <div className="text-gray-500 text-xs">{label}</div>
        <div className="text-white font-semibold text-sm">{value}</div>
      </div>
    </div>
  );
}
