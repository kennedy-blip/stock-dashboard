import { useState } from 'react';
import { BarChart3, Bell, Search, Settings } from 'lucide-react';
import { stocks } from '@/data/stockData';
import { CandlestickChart } from '@/components/CandlestickChart';
import { Watchlist } from '@/components/Watchlist';
import { StockDetails } from '@/components/StockDetails';
import { MarketOverview } from '@/components/MarketOverview';

export function App() {
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL');
  const selectedStock = stocks.find((s) => s.symbol === selectedSymbol) || stocks[0];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Top Navigation Bar */}
      <nav className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-1.5 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  StockVision
                </span>
              </div>
            </div>

            {/* Search */}
            <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search stocks..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full" />
              </button>
              <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
                <Settings className="w-5 h-5" />
              </button>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold ml-1">
                JD
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Market Overview Cards */}
        <div className="mb-6">
          <MarketOverview />
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Watchlist */}
          <div className="lg:col-span-3 xl:col-span-2">
            <Watchlist
              stocks={stocks}
              selected={selectedSymbol}
              onSelect={setSelectedSymbol}
            />
          </div>

          {/* Center: Chart */}
          <div className="lg:col-span-6 xl:col-span-7 space-y-6">
            <CandlestickChart data={selectedStock.data} symbol={selectedStock.symbol} />

            {/* Bottom Stats */}
            <div className="grid grid-cols-3 gap-3">
              <PerformanceCard
                label="1 Day"
                data={selectedStock.data}
                days={1}
              />
              <PerformanceCard
                label="1 Week"
                data={selectedStock.data}
                days={5}
              />
              <PerformanceCard
                label="1 Month"
                data={selectedStock.data}
                days={22}
              />
            </div>
          </div>

          {/* Right: Stock Details */}
          <div className="lg:col-span-3">
            <StockDetails stock={selectedStock} />
          </div>
        </div>
      </main>
    </div>
  );
}

function PerformanceCard({
  label,
  data,
  days,
}: {
  label: string;
  data: { close: number }[];
  days: number;
}) {
  const current = data[data.length - 1].close;
  const past = data[Math.max(0, data.length - 1 - days)].close;
  const change = current - past;
  const changePct = (change / past) * 100;
  const isUp = change >= 0;

  return (
    <div className="bg-gray-900 border border-gray-700/50 rounded-xl p-4">
      <div className="text-gray-400 text-xs font-medium mb-1">{label} Performance</div>
      <div className={`text-lg font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
        {isUp ? '+' : ''}
        {changePct.toFixed(2)}%
      </div>
      <div className={`text-xs ${isUp ? 'text-emerald-500/70' : 'text-red-500/70'}`}>
        {isUp ? '+' : ''}${change.toFixed(2)}
      </div>
    </div>
  );
}
