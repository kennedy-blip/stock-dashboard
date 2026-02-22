export interface CandleData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockInfo {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap: string;
  pe: number;
  high52w: number;
  low52w: number;
  data: CandleData[];
}

function generateCandleData(
  startPrice: number,
  days: number,
  volatility: number,
  trend: number
): CandleData[] {
  const data: CandleData[] = [];
  let price = startPrice;
  const startDate = new Date('2024-06-01');

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    const change = (Math.random() - 0.48 + trend) * volatility * price;
    const open = price;
    const close = price + change;
    const highExtra = Math.random() * volatility * price * 0.5;
    const lowExtra = Math.random() * volatility * price * 0.5;
    const high = Math.max(open, close) + highExtra;
    const low = Math.min(open, close) - lowExtra;
    const volume = Math.floor(20000000 + Math.random() * 80000000);

    data.push({
      date: date.toISOString().split('T')[0],
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume,
    });

    price = close;
  }

  return data;
}

function calcMA(data: CandleData[], period: number): (number | null)[] {
  return data.map((_, i) => {
    if (i < period - 1) return null;
    const slice = data.slice(i - period + 1, i + 1);
    const avg = slice.reduce((sum, d) => sum + d.close, 0) / period;
    return parseFloat(avg.toFixed(2));
  });
}

export function getMovingAverages(data: CandleData[]) {
  return {
    ma7: calcMA(data, 7),
    ma20: calcMA(data, 20),
    ma50: calcMA(data, 50),
  };
}

const aaplData = generateCandleData(185, 180, 0.015, 0.002);
const lastAapl = aaplData[aaplData.length - 1];
const firstAapl = aaplData[0];

const msftData = generateCandleData(420, 180, 0.012, 0.0015);
const lastMsft = msftData[msftData.length - 1];
const firstMsft = msftData[0];

const googlData = generateCandleData(175, 180, 0.018, 0.001);
const lastGoogl = googlData[googlData.length - 1];
const firstGoogl = googlData[0];

const amznData = generateCandleData(185, 180, 0.016, 0.0025);
const lastAmzn = amznData[amznData.length - 1];
const firstAmzn = amznData[0];

const tslaData = generateCandleData(175, 180, 0.035, -0.001);
const lastTsla = tslaData[tslaData.length - 1];
const firstTsla = tslaData[0];

const nvdaData = generateCandleData(880, 180, 0.025, 0.004);
const lastNvda = nvdaData[nvdaData.length - 1];
const firstNvda = nvdaData[0];

const metaData = generateCandleData(480, 180, 0.02, 0.002);
const lastMeta = metaData[metaData.length - 1];
const firstMeta = metaData[0];

const jpmorData = generateCandleData(195, 180, 0.01, 0.001);
const lastJpmor = jpmorData[jpmorData.length - 1];
const firstJpmor = jpmorData[0];

function makeStock(
  symbol: string,
  name: string,
  data: CandleData[],
  last: CandleData,
  first: CandleData,
  marketCap: string,
  pe: number
): StockInfo {
  const change = parseFloat((last.close - first.close).toFixed(2));
  const changePercent = parseFloat(((change / first.close) * 100).toFixed(2));
  const prices = data.map((d) => d.close);
  return {
    symbol,
    name,
    price: last.close,
    change,
    changePercent,
    marketCap,
    pe,
    high52w: parseFloat(Math.max(...prices).toFixed(2)),
    low52w: parseFloat(Math.min(...prices).toFixed(2)),
    data,
  };
}

export const stocks: StockInfo[] = [
  makeStock('AAPL', 'Apple Inc.', aaplData, lastAapl, firstAapl, '2.89T', 30.5),
  makeStock('MSFT', 'Microsoft Corp.', msftData, lastMsft, firstMsft, '3.12T', 36.2),
  makeStock('GOOGL', 'Alphabet Inc.', googlData, lastGoogl, firstGoogl, '2.15T', 25.8),
  makeStock('AMZN', 'Amazon.com Inc.', amznData, lastAmzn, firstAmzn, '1.92T', 62.1),
  makeStock('TSLA', 'Tesla Inc.', tslaData, lastTsla, firstTsla, '555B', 48.3),
  makeStock('NVDA', 'NVIDIA Corp.', nvdaData, lastNvda, firstNvda, '3.05T', 68.7),
  makeStock('META', 'Meta Platforms', metaData, lastMeta, firstMeta, '1.28T', 27.4),
  makeStock('JPM', 'JPMorgan Chase', jpmorData, lastJpmor, firstJpmor, '570B', 11.8),
];
