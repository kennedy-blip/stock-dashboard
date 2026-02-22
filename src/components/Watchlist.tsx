import { TrendingUp, TrendingDown, Star } from 'lucide-react';
import type { StockInfo } from '@/data/stockData';

interface Props {
  stocks: StockInfo[];
  selected: string;
  onSelect: (symbol: string) => void;
}

export function Watchlist({ stocks, selected, onSelect }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700/50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700/50">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          <h2 className="text-white font-semibold text-sm">Watchlist</h2>
        </div>
        <span className="text-gray-500 text-xs">{stocks.length} stocks</span>
      </div>

      <div className="divide-y divide-gray-800/50">
        {stocks.map((stock) => {
          const isUp = stock.change >= 0;
          const isSelected = stock.symbol === selected;
          return (
            <button
              key={stock.symbol}
              onClick={() => onSelect(stock.symbol)}
              className={`w-full flex items-center justify-between px-4 py-3 transition-colors hover:bg-gray-800/50 ${
                isSelected ? 'bg-gray-800/80 border-l-2 border-blue-500' : 'border-l-2 border-transparent'
              }`}
            >
              <div className="text-left">
                <div className="text-white font-semibold text-sm">{stock.symbol}</div>
                <div className="text-gray-500 text-xs truncate max-w-[120px]">{stock.name}</div>
              </div>
              <div className="text-right">
                <div className="text-white font-medium text-sm">${stock.price.toFixed(2)}</div>
                <div
                  className={`flex items-center justify-end gap-1 text-xs font-medium ${
                    isUp ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {isUp ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  <span>
                    {isUp ? '+' : ''}
                    {stock.changePercent.toFixed(2)}%
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
