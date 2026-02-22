import { useState, useMemo, useCallback } from 'react';
import type { CandleData } from '@/data/stockData';
import { getMovingAverages } from '@/data/stockData';

interface Props {
  data: CandleData[];
  symbol: string;
}

type TimeRange = '1M' | '3M' | '6M';

export function CandlestickChart({ data, symbol }: Props) {
  const [timeRange, setTimeRange] = useState<TimeRange>('3M');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [showMA7, setShowMA7] = useState(true);
  const [showMA20, setShowMA20] = useState(true);
  const [showMA50, setShowMA50] = useState(false);

  const filteredData = useMemo(() => {
    const len = data.length;
    switch (timeRange) {
      case '1M': return data.slice(Math.max(0, len - 22));
      case '3M': return data.slice(Math.max(0, len - 66));
      case '6M': return data;
      default: return data;
    }
  }, [data, timeRange]);

  const mas = useMemo(() => getMovingAverages(data), [data]);

  const masFiltered = useMemo(() => {
    const len = data.length;
    const startIdx = len - filteredData.length;
    return {
      ma7: mas.ma7.slice(startIdx),
      ma20: mas.ma20.slice(startIdx),
      ma50: mas.ma50.slice(startIdx),
    };
  }, [mas, data.length, filteredData.length]);

  // Chart dimensions
  const width = 900;
  const height = 400;
  const volumeHeight = 80;
  const padding = { top: 20, right: 70, bottom: 30, left: 10 };
  const chartHeight = height - volumeHeight - padding.top - padding.bottom;
  const chartWidth = width - padding.left - padding.right;

  const { priceMin, priceMax, volMax, candleWidth, gap } = useMemo(() => {
    const prices = filteredData.flatMap((d) => [d.high, d.low]);
    const allMaValues = [
      ...(showMA7 ? masFiltered.ma7 : []),
      ...(showMA20 ? masFiltered.ma20 : []),
      ...(showMA50 ? masFiltered.ma50 : []),
    ].filter((v): v is number => v !== null);
    const allPrices = [...prices, ...allMaValues];

    const pMin = Math.min(...allPrices);
    const pMax = Math.max(...allPrices);
    const pPad = (pMax - pMin) * 0.05;

    const vols = filteredData.map((d) => d.volume);
    const totalWidth = chartWidth / filteredData.length;
    return {
      priceMin: pMin - pPad,
      priceMax: pMax + pPad,
      volMax: Math.max(...vols),
      candleWidth: Math.max(2, totalWidth * 0.7),
      gap: totalWidth,
    };
  }, [filteredData, masFiltered, chartWidth, showMA7, showMA20, showMA50]);

  const priceToY = useCallback(
    (price: number) => {
      return padding.top + chartHeight - ((price - priceMin) / (priceMax - priceMin)) * chartHeight;
    },
    [priceMin, priceMax, chartHeight, padding.top]
  );

  const volToY = useCallback(
    (vol: number) => {
      const volAreaTop = padding.top + chartHeight + 10;
      return volAreaTop + volumeHeight - (vol / volMax) * volumeHeight;
    },
    [volMax, chartHeight, padding.top, volumeHeight]
  );

  const xForIndex = useCallback(
    (i: number) => padding.left + gap * i + gap / 2,
    [padding.left, gap]
  );

  const makeMaPath = useCallback(
    (values: (number | null)[]) => {
      let path = '';
      values.forEach((v, i) => {
        if (v === null) return;
        const x = xForIndex(i);
        const y = priceToY(v);
        if (path === '' || values[i - 1] === null) {
          path += `M ${x} ${y} `;
        } else {
          path += `L ${x} ${y} `;
        }
      });
      return path;
    },
    [xForIndex, priceToY]
  );

  const hovered = hoveredIndex !== null ? filteredData[hoveredIndex] : null;

  // Price grid lines
  const priceRange = priceMax - priceMin;
  const gridStep = parseFloat((priceRange / 5).toFixed(2));
  const gridLines: number[] = [];
  for (let p = Math.ceil(priceMin / gridStep) * gridStep; p <= priceMax; p += gridStep) {
    gridLines.push(parseFloat(p.toFixed(2)));
  }

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700/50 p-4">
      {/* Header controls */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-white font-bold text-lg">{symbol}</span>
          <div className="flex gap-1 ml-4">
            {(['1M', '3M', '6M'] as TimeRange[]).map((r) => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                  timeRange === r
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1 cursor-pointer">
            <input
              type="checkbox"
              checked={showMA7}
              onChange={() => setShowMA7(!showMA7)}
              className="sr-only"
            />
            <span
              className={`w-3 h-3 rounded-full border-2 ${
                showMA7 ? 'bg-yellow-400 border-yellow-400' : 'border-gray-600'
              }`}
            />
            <span className="text-xs text-gray-400">MA7</span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer">
            <input
              type="checkbox"
              checked={showMA20}
              onChange={() => setShowMA20(!showMA20)}
              className="sr-only"
            />
            <span
              className={`w-3 h-3 rounded-full border-2 ${
                showMA20 ? 'bg-cyan-400 border-cyan-400' : 'border-gray-600'
              }`}
            />
            <span className="text-xs text-gray-400">MA20</span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer">
            <input
              type="checkbox"
              checked={showMA50}
              onChange={() => setShowMA50(!showMA50)}
              className="sr-only"
            />
            <span
              className={`w-3 h-3 rounded-full border-2 ${
                showMA50 ? 'bg-purple-400 border-purple-400' : 'border-gray-600'
              }`}
            />
            <span className="text-xs text-gray-400">MA50</span>
          </label>
        </div>
      </div>

      {/* Tooltip */}
      <div className="h-5 mb-1">
        {hovered && (
          <div className="flex items-center gap-4 text-xs">
            <span className="text-gray-400">{hovered.date}</span>
            <span className="text-gray-300">
              O: <span className="text-white font-medium">{hovered.open.toFixed(2)}</span>
            </span>
            <span className="text-gray-300">
              H: <span className="text-white font-medium">{hovered.high.toFixed(2)}</span>
            </span>
            <span className="text-gray-300">
              L: <span className="text-white font-medium">{hovered.low.toFixed(2)}</span>
            </span>
            <span className="text-gray-300">
              C:{' '}
              <span
                className={`font-medium ${
                  hovered.close >= hovered.open ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {hovered.close.toFixed(2)}
              </span>
            </span>
            <span className="text-gray-300">
              Vol:{' '}
              <span className="text-white font-medium">
                {(hovered.volume / 1000000).toFixed(1)}M
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Chart SVG */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {/* Grid lines */}
        {gridLines.map((p) => (
          <g key={p}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={priceToY(p)}
              y2={priceToY(p)}
              stroke="#374151"
              strokeWidth={0.5}
              strokeDasharray="4,4"
            />
            <text
              x={width - padding.right + 8}
              y={priceToY(p) + 4}
              fill="#9CA3AF"
              fontSize={10}
            >
              {p.toFixed(0)}
            </text>
          </g>
        ))}

        {/* Volume separator */}
        <line
          x1={padding.left}
          x2={width - padding.right}
          y1={padding.top + chartHeight + 8}
          y2={padding.top + chartHeight + 8}
          stroke="#374151"
          strokeWidth={0.5}
        />

        {/* Volume bars */}
        {filteredData.map((d, i) => {
          const x = xForIndex(i) - candleWidth / 2;
          const y = volToY(d.volume);
          const h = padding.top + chartHeight + 10 + volumeHeight - y;
          const isUp = d.close >= d.open;
          return (
            <rect
              key={`vol-${i}`}
              x={x}
              y={y}
              width={candleWidth}
              height={Math.max(0, h)}
              fill={isUp ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}
              rx={1}
            />
          );
        })}

        {/* Candlesticks */}
        {filteredData.map((d, i) => {
          const x = xForIndex(i);
          const isUp = d.close >= d.open;
          const bodyTop = priceToY(Math.max(d.open, d.close));
          const bodyBottom = priceToY(Math.min(d.open, d.close));
          const bodyHeight = Math.max(1, bodyBottom - bodyTop);
          const color = isUp ? '#10B981' : '#EF4444';

          return (
            <g key={`candle-${i}`}>
              {/* Wick */}
              <line
                x1={x}
                x2={x}
                y1={priceToY(d.high)}
                y2={priceToY(d.low)}
                stroke={color}
                strokeWidth={1}
              />
              {/* Body */}
              <rect
                x={x - candleWidth / 2}
                y={bodyTop}
                width={candleWidth}
                height={bodyHeight}
                fill={isUp ? color : color}
                stroke={color}
                strokeWidth={0.5}
                rx={1}
              />
            </g>
          );
        })}

        {/* Moving averages */}
        {showMA7 && (
          <path d={makeMaPath(masFiltered.ma7)} fill="none" stroke="#FBBF24" strokeWidth={1.5} />
        )}
        {showMA20 && (
          <path d={makeMaPath(masFiltered.ma20)} fill="none" stroke="#22D3EE" strokeWidth={1.5} />
        )}
        {showMA50 && (
          <path d={makeMaPath(masFiltered.ma50)} fill="none" stroke="#A78BFA" strokeWidth={1.5} />
        )}

        {/* Hover overlay & crosshair */}
        {hoveredIndex !== null && (
          <>
            <line
              x1={xForIndex(hoveredIndex)}
              x2={xForIndex(hoveredIndex)}
              y1={padding.top}
              y2={padding.top + chartHeight + volumeHeight + 10}
              stroke="#6B7280"
              strokeWidth={0.5}
              strokeDasharray="3,3"
            />
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={priceToY(filteredData[hoveredIndex].close)}
              y2={priceToY(filteredData[hoveredIndex].close)}
              stroke="#6B7280"
              strokeWidth={0.5}
              strokeDasharray="3,3"
            />
            <rect
              x={width - padding.right}
              y={priceToY(filteredData[hoveredIndex].close) - 10}
              width={60}
              height={20}
              fill="#3B82F6"
              rx={3}
            />
            <text
              x={width - padding.right + 30}
              y={priceToY(filteredData[hoveredIndex].close) + 4}
              fill="white"
              fontSize={10}
              textAnchor="middle"
              fontWeight="bold"
            >
              {filteredData[hoveredIndex].close.toFixed(2)}
            </text>
          </>
        )}

        {/* Invisible hit areas for hover */}
        {filteredData.map((_, i) => (
          <rect
            key={`hit-${i}`}
            x={xForIndex(i) - gap / 2}
            y={padding.top}
            width={gap}
            height={chartHeight + volumeHeight + 10}
            fill="transparent"
            onMouseEnter={() => setHoveredIndex(i)}
          />
        ))}

        {/* Date labels */}
        {filteredData
          .filter((_, i) => i % Math.max(1, Math.floor(filteredData.length / 8)) === 0)
          .map((d, _idx) => {
            const origIdx = filteredData.indexOf(d);
            return (
              <text
                key={`date-${origIdx}`}
                x={xForIndex(origIdx)}
                y={height - 2}
                fill="#6B7280"
                fontSize={9}
                textAnchor="middle"
              >
                {d.date.slice(5)}
              </text>
            );
          })}
      </svg>
    </div>
  );
}
