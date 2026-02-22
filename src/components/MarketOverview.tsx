import { TrendingUp, TrendingDown, BarChart2, Zap } from 'lucide-react';

const marketData = [
  { name: 'S&P 500', value: '5,487.32', change: '+0.84%', up: true },
  { name: 'NASDAQ', value: '17,234.89', change: '+1.12%', up: true },
  { name: 'DOW', value: '39,150.33', change: '-0.22%', up: false },
  { name: 'VIX', value: '13.42', change: '-2.31%', up: false },
];

export function MarketOverview() {
  return (
    <div className="grid grid-cols-4 gap-3">
      {marketData.map((item, idx) => {
        const icons = [BarChart2, Zap, TrendingUp, TrendingDown];
        const Icon = icons[idx];
        return (
          <div
            key={item.name}
            className="bg-gray-900 border border-gray-700/50 rounded-xl p-4 flex items-center gap-3"
          >
            <div
              className={`p-2 rounded-lg ${
                item.up ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-gray-400 text-xs font-medium">{item.name}</div>
              <div className="text-white font-bold text-sm">{item.value}</div>
              <div
                className={`text-xs font-semibold ${
                  item.up ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {item.change}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
