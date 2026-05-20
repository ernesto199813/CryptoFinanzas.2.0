'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Activity, Target, Zap,
  RefreshCw, Brain, AlertTriangle, CheckCircle,
  BarChart2, Info, Clock
} from 'lucide-react';
import {
  ComposedChart, AreaChart, Area, Line, Bar, Scatter, ScatterChart,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, ReferenceArea, Legend
} from 'recharts';
import styles from '@/styles/BitcoinOracle.module.css';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ChartPoint {
  date: string;
  price: number;
  volume: number;
  ma50?: number;
  ma200?: number;
  ema21?: number;
  bbUpper?: number;
  bbMiddle?: number;
  bbLower?: number;
}

interface CurrentMarket {
  price: number;
  change24h: number;
  marketCap: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  ath: number;
}

interface TechnicalSignals {
  rsi: number;
  rsiScore: number;
  macd: number;
  macdSignalLine: number;
  macdHistogram: number;
  macdScore: number;
  bbUpper: number;
  bbMiddle: number;
  bbLower: number;
  bbPosition: number;
  bbWidth: number;
  bbScore: number;
  ma50: number;
  ma200: number;
  ema21: number;
  goldenCross: boolean;
  maScore: number;
  technicalScore: number;
}

interface OnChainMetrics {
  mvrvEstimate: number;
  mvrvZone: string;
  mvrvScore: number;
  s2f: number;
  s2fModelPrice: number;
  s2fPremium: number;
  s2fScore: number;
  hashRibbonStatus: string;
  hashRibbonScore: number;
  onChainScore: number;
}

interface FearGreedPoint { value: number; date: string; label: string }

interface SentimentData {
  current: number;
  label: string;
  history: FearGreedPoint[];
  sentimentScore: number;
}

interface OracleVerdict {
  technicalScore: number;
  onChainScore: number;
  sentimentScore: number;
  compositeScore: number;
  signal: 'STRONG BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG SELL';
  confidence: number;
}

interface Projections {
  bear: { d7: number; d30: number; d90: number };
  base: { d7: number; d30: number; d90: number };
  bull: { d7: number; d30: number; d90: number };
}

interface KeyLevel {
  price: number;
  type: 'support' | 'resistance';
  strength: number;
  strengthLabel: string;
  sources: string[];
  isCurrent: boolean;
}

interface HistZone {
  center: number;
  count: number;
  lower: number;
  upper: number;
}

interface ZoneChartPoint {
  date: string;
  price: number;
  buyDot?: number;
  sellDot?: number;
}

interface ZoneData {
  zoneType: 'strong_buy' | 'buy' | 'neutral' | 'sell' | 'strong_sell';
  zoneLabel: string;
  zoneColor: string;
  levels: KeyLevel[];
  histBuyZones: HistZone[];
  histSellZones: HistZone[];
  zoneChartData: ZoneChartPoint[];
  fibLevels: { level: string; price: number; type: 'support' | 'resistance' }[];
  nearestSupport: number;
  nearestResistance: number;
  distToSupport: number;
  distToResistance: number;
  totalBuySignals: number;
  totalSellSignals: number;
}

// ─── Math Helpers ─────────────────────────────────────────────────────────────

function sma(arr: number[], period: number): number[] {
  const out: number[] = new Array(arr.length).fill(NaN);
  for (let i = period - 1; i < arr.length; i++) {
    out[i] = arr.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
  }
  return out;
}

function ema(arr: number[], period: number): number[] {
  const out: number[] = new Array(arr.length).fill(NaN);
  const k = 2 / (period + 1);
  let firstValid = period - 1;
  let sum = 0;
  for (let i = 0; i < period; i++) sum += arr[i];
  out[firstValid] = sum / period;
  for (let i = firstValid + 1; i < arr.length; i++) {
    out[i] = arr[i] * k + out[i - 1] * (1 - k);
  }
  return out;
}

function rsi(prices: number[], period = 14): number {
  if (prices.length < period + 1) return 50;
  const changes = prices.slice(1).map((p, i) => p - prices[i]);
  const recent = changes.slice(-period);
  const gains = recent.filter(c => c > 0).reduce((a, b) => a + b, 0) / period;
  const losses = recent.filter(c => c < 0).map(Math.abs).reduce((a, b) => a + b, 0) / period;
  if (losses === 0) return 100;
  return 100 - 100 / (1 + gains / losses);
}

function macd(prices: number[]): { macd: number; signal: number; histogram: number } {
  const e12 = ema(prices, 12);
  const e26 = ema(prices, 26);
  const macdLine: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    if (!isNaN(e12[i]) && !isNaN(e26[i])) macdLine.push(e12[i] - e26[i]);
  }
  const signalArr = ema(macdLine, 9);
  const lastMacd = macdLine[macdLine.length - 1] ?? 0;
  const lastSignal = signalArr[signalArr.length - 1] ?? 0;
  return { macd: lastMacd, signal: lastSignal, histogram: lastMacd - lastSignal };
}

function bollingerBands(prices: number[], period = 20, mult = 2) {
  const slice = prices.slice(-period);
  const mid = slice.reduce((a, b) => a + b, 0) / period;
  const std = Math.sqrt(slice.reduce((a, b) => a + (b - mid) ** 2, 0) / period);
  return { upper: mid + mult * std, middle: mid, lower: mid - mult * std, std };
}

function annualizedVol(prices: number[], period = 30): number {
  if (prices.length < period + 1) return 0.6;
  const returns = prices.slice(-period - 1).slice(1).map((p, i) =>
    Math.log(p / prices.slice(-period - 1)[i])
  );
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / returns.length;
  return Math.sqrt(variance * 252);
}

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

function fmtUSD(n: number): string {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

// ─── Zone Analysis Helpers ────────────────────────────────────────────────────

// Rolling RSI using Wilder's smoothing — O(n)
function rollingRSISmoothed(prices: number[], period = 14): number[] {
  const result = new Array(prices.length).fill(NaN);
  if (prices.length <= period) return result;
  const changes = prices.slice(1).map((p, i) => p - prices[i]);
  let avgGain = 0, avgLoss = 0;
  for (let i = 0; i < period; i++) {
    if (changes[i] > 0) avgGain += changes[i]; else avgLoss += Math.abs(changes[i]);
  }
  avgGain /= period; avgLoss /= period;
  result[period] = 100 - 100 / (1 + avgGain / (avgLoss || 0.001));
  for (let i = period; i < changes.length; i++) {
    const gain = Math.max(changes[i], 0);
    const loss = Math.abs(Math.min(changes[i], 0));
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    result[i + 1] = 100 - 100 / (1 + avgGain / (avgLoss || 0.001));
  }
  return result;
}

// Rolling Bollinger position for each price point
function rollingBBPos(prices: number[], period = 20, mult = 2): number[] {
  const result = new Array(prices.length).fill(NaN);
  for (let i = period - 1; i < prices.length; i++) {
    const slice = prices.slice(i - period + 1, i + 1);
    const mid = slice.reduce((a, b) => a + b, 0) / period;
    const std = Math.sqrt(slice.reduce((a, b) => a + (b - mid) ** 2, 0) / period);
    const upper = mid + mult * std, lower = mid - mult * std;
    if (upper !== lower) result[i] = (prices[i] - lower) / (upper - lower);
  }
  return result;
}

// Find swing lows (potential support pivots)
function findPivotLows(prices: number[], lookback = 6): { price: number; idx: number }[] {
  const out: { price: number; idx: number }[] = [];
  for (let i = lookback; i < prices.length - lookback; i++) {
    const left = prices.slice(i - lookback, i);
    const right = prices.slice(i + 1, i + lookback + 1);
    if (prices[i] <= Math.min(...left) && prices[i] <= Math.min(...right)) {
      out.push({ price: prices[i], idx: i });
    }
  }
  return out;
}

// Find swing highs (potential resistance pivots)
function findPivotHighs(prices: number[], lookback = 6): { price: number; idx: number }[] {
  const out: { price: number; idx: number }[] = [];
  for (let i = lookback; i < prices.length - lookback; i++) {
    const left = prices.slice(i - lookback, i);
    const right = prices.slice(i + 1, i + lookback + 1);
    if (prices[i] >= Math.max(...left) && prices[i] >= Math.max(...right)) {
      out.push({ price: prices[i], idx: i });
    }
  }
  return out;
}

// Cluster nearby price levels (threshold = % proximity)
function clusterPriceLevels(
  rawLevels: { price: number; type: 'support' | 'resistance'; source: string }[],
  threshold = 0.025
): KeyLevel[] {
  const clusters: { price: number; type: 'support'|'resistance'; prices: number[]; sources: string[] }[] = [];
  for (const lv of rawLevels) {
    const found = clusters.find(c => c.type === lv.type && Math.abs(c.price - lv.price) / c.price < threshold);
    if (found) {
      found.prices.push(lv.price);
      found.price = found.prices.reduce((a, b) => a + b, 0) / found.prices.length;
      if (!found.sources.includes(lv.source)) found.sources.push(lv.source);
    } else {
      clusters.push({ price: lv.price, type: lv.type, prices: [lv.price], sources: [lv.source] });
    }
  }
  return clusters.map(c => {
    const s = Math.min(c.sources.length + (c.prices.length > 2 ? 1 : 0), 5);
    return {
      price: c.price,
      type: c.type,
      strength: s,
      strengthLabel: s >= 4 ? 'Muy Fuerte' : s >= 3 ? 'Fuerte' : s >= 2 ? 'Moderado' : 'Débil',
      sources: c.sources,
      isCurrent: false,
    };
  }).sort((a, b) => b.strength - a.strength);
}

// Cluster raw signal prices into historical zones
function clusterSignalPrices(priceArr: number[], bandPct = 0.045): HistZone[] {
  if (!priceArr.length) return [];
  const sorted = [...priceArr].sort((a, b) => a - b);
  const clusters: { prices: number[]; center: number }[] = [];
  for (const p of sorted) {
    const found = clusters.find(c => Math.abs(c.center - p) / c.center < bandPct);
    if (found) {
      found.prices.push(p);
      found.center = found.prices.reduce((a, b) => a + b, 0) / found.prices.length;
    } else {
      clusters.push({ prices: [p], center: p });
    }
  }
  return clusters
    .filter(c => c.prices.length >= 1)
    .map(c => ({
      center: c.center,
      count: c.prices.length,
      lower: Math.min(...c.prices) * 0.985,
      upper: Math.max(...c.prices) * 1.015,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

// Fibonacci retracement levels from ATH to swing low
function fibonacciLevels(high: number, low: number) {
  const range = high - low;
  const fibs = [
    { pct: 0, label: 'ATH (0%)' },
    { pct: 0.236, label: 'Fib 23.6%' },
    { pct: 0.382, label: 'Fib 38.2%' },
    { pct: 0.5, label: 'Fib 50.0%' },
    { pct: 0.618, label: 'Fib 61.8% (Oro)' },
    { pct: 0.786, label: 'Fib 78.6%' },
    { pct: 1, label: 'Mínimo (100%)' },
  ];
  return fibs.map(f => ({
    level: f.label,
    price: high - range * f.pct,
    type: (f.pct <= 0.236 ? 'resistance' : 'support') as 'support' | 'resistance',
  }));
}

// Master zone computation
function computeZones(
  prices: number[],
  dates: string[],
  currentPrice: number,
  tech: TechnicalSignals,
): ZoneData {
  const rsiArr = rollingRSISmoothed(prices);
  const bbPosArr = rollingBBPos(prices);

  // Collect historical buy/sell signal prices
  const histBuyPrices: number[] = [];
  const histSellPrices: number[] = [];

  for (let i = 20; i < prices.length; i++) {
    const r = rsiArr[i], bb = bbPosArr[i];
    if (isNaN(r) || isNaN(bb)) continue;
    if (r < 35 && bb < 0.28) histBuyPrices.push(prices[i]);
    if (r > 65 && bb > 0.72) histSellPrices.push(prices[i]);
  }

  const histBuyZones = clusterSignalPrices(histBuyPrices);
  const histSellZones = clusterSignalPrices(histSellPrices);

  // Pivot levels
  const pivotLows = findPivotLows(prices, 7);
  const pivotHighs = findPivotHighs(prices, 7);

  // Collect all technical levels
  const rawLevels: { price: number; type: 'support' | 'resistance'; source: string }[] = [
    ...pivotLows.map(p => ({ price: p.price, type: 'support' as const, source: 'Pivot Low' })),
    ...pivotHighs.map(p => ({ price: p.price, type: 'resistance' as const, source: 'Pivot High' })),
    { price: tech.ma50, type: currentPrice > tech.ma50 ? 'support' : 'resistance', source: 'MA50' },
    { price: tech.ma200, type: currentPrice > tech.ma200 ? 'support' : 'resistance', source: 'MA200' },
    { price: tech.ema21, type: currentPrice > tech.ema21 ? 'support' : 'resistance', source: 'EMA21' },
    { price: tech.bbLower, type: 'support', source: 'BB Inferior' },
    { price: tech.bbMiddle, type: currentPrice > tech.bbMiddle ? 'support' : 'resistance', source: 'BB Media' },
    { price: tech.bbUpper, type: 'resistance', source: 'BB Superior' },
    // Historical buy zones as support levels
    ...histBuyZones.map(z => ({ price: z.center, type: 'support' as const, source: `Zona Compra Hist. (×${z.count})` })),
    // Historical sell zones as resistance levels
    ...histSellZones.map(z => ({ price: z.center, type: 'resistance' as const, source: `Zona Venta Hist. (×${z.count})` })),
  ];

  const clustered = clusterPriceLevels(rawLevels, 0.025);
  const levels: KeyLevel[] = clustered
    .map(lv => ({ ...lv, isCurrent: Math.abs(lv.price - currentPrice) / currentPrice < 0.03 }))
    .sort((a, b) => b.price - a.price)
    .slice(0, 14);

  // Fibonacci levels from 200-day high to 200-day low
  const maxPrice = Math.max(...prices);
  const minPrice = Math.min(...prices);
  const fibLevels = fibonacciLevels(maxPrice, minPrice);

  // Nearest support and resistance
  const supports = levels.filter(l => l.type === 'support' && l.price < currentPrice * 0.995);
  const resistances = levels.filter(l => l.type === 'resistance' && l.price > currentPrice * 1.005);
  const nearestSupport = supports.length ? Math.max(...supports.map(s => s.price)) : currentPrice * 0.9;
  const nearestResistance = resistances.length ? Math.min(...resistances.map(r => r.price)) : currentPrice * 1.1;
  const distToSupport = ((currentPrice - nearestSupport) / currentPrice) * 100;
  const distToResistance = ((nearestResistance - currentPrice) / currentPrice) * 100;

  // Current zone classification
  const nearBuy = histBuyZones.some(z => currentPrice >= z.lower * 0.96 && currentPrice <= z.upper * 1.04);
  const nearSell = histSellZones.some(z => currentPrice >= z.lower * 0.96 && currentPrice <= z.upper * 1.04);
  const r = tech.rsi, bb = tech.bbPosition;

  let zoneType: ZoneData['zoneType'];
  let zoneLabel: string, zoneColor: string;
  if ((nearBuy || bb < 0.2) && r < 40) {
    zoneType = 'strong_buy'; zoneLabel = 'ZONA DE COMPRA FUERTE'; zoneColor = '#10b981';
  } else if (nearBuy || r < 45 || bb < 0.32) {
    zoneType = 'buy'; zoneLabel = 'ZONA DE COMPRA'; zoneColor = '#22c55e';
  } else if ((nearSell || bb > 0.8) && r > 60) {
    zoneType = 'strong_sell'; zoneLabel = 'ZONA DE VENTA FUERTE'; zoneColor = '#dc2626';
  } else if (nearSell || r > 55 || bb > 0.68) {
    zoneType = 'sell'; zoneLabel = 'ZONA DE VENTA'; zoneColor = '#ef4444';
  } else {
    zoneType = 'neutral'; zoneLabel = 'ZONA NEUTRAL'; zoneColor = '#f59e0b';
  }

  // Chart data with signal markers
  const zoneChartData: ZoneChartPoint[] = dates.slice(-120).map((date, i) => {
    const absIdx = prices.length - 120 + i;
    const ri = rsiArr[absIdx], bbi = bbPosArr[absIdx];
    const isBuy = !isNaN(ri) && !isNaN(bbi) && ri < 35 && bbi < 0.28;
    const isSell = !isNaN(ri) && !isNaN(bbi) && ri > 65 && bbi > 0.72;
    return {
      date,
      price: Math.round(prices[absIdx]),
      buyDot: isBuy ? Math.round(prices[absIdx]) : undefined,
      sellDot: isSell ? Math.round(prices[absIdx]) : undefined,
    };
  });

  return {
    zoneType, zoneLabel, zoneColor,
    levels, histBuyZones, histSellZones,
    zoneChartData, fibLevels,
    nearestSupport, nearestResistance,
    distToSupport, distToResistance,
    totalBuySignals: histBuyPrices.length,
    totalSellSignals: histSellPrices.length,
  };
}

// ─── Long-Term Projections ────────────────────────────────────────────────────

interface LongTermPoint {
  label: string;
  calYear: number;
  bear: number;
  base: number;
  bull: number;
  isHalving: boolean;
  halvingLabel?: string;
}

interface LongTermProjections {
  bearCAGR: number;
  baseCAGR: number;
  bullCAGR: number;
  points: LongTermPoint[];
}

function computeLongTermProjections(currentPrice: number, compositeScore: number): LongTermProjections {
  const BASE_YEAR = 2026;
  // Upcoming Bitcoin halvings
  const halvingYears: Record<number, string> = { 2028: '5.° Halving', 2032: '6.° Halving' };

  // CAGR per scenario
  const bearCAGR = 0.05;
  const baseCAGR = compositeScore > 0.3 ? 0.28 : compositeScore > -0.3 ? 0.20 : 0.10;
  const bullCAGR = 0.55;

  const points: LongTermPoint[] = Array.from({ length: 11 }, (_, i) => {
    const calYear = BASE_YEAR + i;
    return {
      label: i === 0 ? 'Hoy' : String(calYear),
      calYear,
      bear: Math.round(currentPrice * (1 + bearCAGR) ** i),
      base: Math.round(currentPrice * (1 + baseCAGR) ** i),
      bull: Math.round(currentPrice * (1 + bullCAGR) ** i),
      isHalving: calYear in halvingYears,
      halvingLabel: halvingYears[calYear],
    };
  });

  return { bearCAGR, baseCAGR, bullCAGR, points };
}

// ─── Score Engines ────────────────────────────────────────────────────────────

function scoreRSI(r: number): number {
  if (r < 20) return 1.0;
  if (r < 30) return 0.7;
  if (r < 40) return 0.35;
  if (r <= 60) return 0;
  if (r <= 70) return -0.35;
  if (r <= 80) return -0.7;
  return -1.0;
}

function scoreMACD(m: number, s: number): number {
  if (m > s && m > 0) return 0.8;
  if (m > s && m <= 0) return 0.4;
  if (m < s && m >= 0) return -0.4;
  return -0.8;
}

function scoreBB(price: number, upper: number, lower: number, middle: number): number {
  if (price < lower) return 0.9;
  if (price > upper) return -0.9;
  const pos = (price - lower) / (upper - lower);
  if (pos < 0.25) return 0.35;
  if (pos > 0.75) return -0.35;
  return 0;
}

function scoreMAs(price: number, m50: number, m200: number): number {
  const golden = m50 > m200;
  let s = golden ? 0.5 : -0.5;
  if (price > m50) s += 0.25;
  if (price > m200) s += 0.25;
  return clamp(s, -1, 1);
}

function scoreMVRV(mvrv: number): number {
  if (mvrv < 0.8) return 1.0;
  if (mvrv < 1.5) return 0.5;
  if (mvrv < 2.5) return 0;
  if (mvrv < 3.5) return -0.5;
  return -1.0;
}

function scoreS2F(premium: number): number {
  // premium = (currentPrice - modelPrice) / modelPrice
  if (premium < -0.5) return 0.9;
  if (premium < -0.2) return 0.5;
  if (premium < 0.2) return 0;
  if (premium < 0.5) return -0.4;
  return -0.8;
}

function scoreFearGreed(fg: number): number {
  if (fg < 10) return 1.0;
  if (fg < 25) return 0.8;
  if (fg < 40) return 0.45;
  if (fg <= 60) return 0;
  if (fg <= 75) return -0.45;
  if (fg <= 90) return -0.8;
  return -1.0;
}

function mapSignal(score: number): OracleVerdict['signal'] {
  if (score >= 0.5) return 'STRONG BUY';
  if (score >= 0.2) return 'BUY';
  if (score > -0.2) return 'NEUTRAL';
  if (score > -0.5) return 'SELL';
  return 'STRONG SELL';
}

// ─── Data Fetching ────────────────────────────────────────────────────────────

const CACHE_TTL = 5 * 60 * 1000; // 5 min

function getCached<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { ts, data } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL) return null;
    return data as T;
  } catch { return null; }
}

function setCache(key: string, data: unknown) {
  try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data })); } catch { /* ignore */ }
}

async function fetchBTCHistory(): Promise<{ prices: [number, number][]; market_caps: [number, number][]; total_volumes: [number, number][] }> {
  const cached = getCached<ReturnType<typeof fetchBTCHistory> extends Promise<infer T> ? T : never>('btc_history');
  if (cached) return cached;
  const r = await fetch(
    'https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=200&interval=daily',
    { headers: { 'Accept': 'application/json' } }
  );
  if (!r.ok) throw new Error('CoinGecko history error');
  const data = await r.json();
  setCache('btc_history', data);
  return data;
}

async function fetchBTCCurrent(): Promise<CurrentMarket> {
  const cached = getCached<CurrentMarket>('btc_current');
  if (cached) return cached;
  const r = await fetch(
    'https://api.coingecko.com/api/v3/coins/bitcoin?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false',
    { headers: { 'Accept': 'application/json' } }
  );
  if (!r.ok) throw new Error('CoinGecko current error');
  const d = await r.json();
  const data: CurrentMarket = {
    price: d.market_data.current_price.usd,
    change24h: d.market_data.price_change_percentage_24h,
    marketCap: d.market_data.market_cap.usd,
    volume24h: d.market_data.total_volume.usd,
    high24h: d.market_data.high_24h.usd,
    low24h: d.market_data.low_24h.usd,
    ath: d.market_data.ath.usd,
  };
  setCache('btc_current', data);
  return data;
}

async function fetchFearGreed(): Promise<SentimentData> {
  const cached = getCached<SentimentData>('fear_greed');
  if (cached) return cached;
  const r = await fetch('https://api.alternative.me/fng/?limit=30');
  if (!r.ok) throw new Error('Fear & Greed error');
  const d = await r.json();
  const history: FearGreedPoint[] = (d.data as { value: string; value_classification: string; timestamp: string }[])
    .slice(0, 30)
    .reverse()
    .map(p => ({
      value: Number(p.value),
      label: p.value_classification,
      date: new Date(Number(p.timestamp) * 1000).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
    }));
  const current = history[history.length - 1];
  const data: SentimentData = {
    current: current.value,
    label: current.label,
    history,
    sentimentScore: scoreFearGreed(current.value),
  };
  setCache('fear_greed', data);
  return data;
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function Gauge({ value, min, max, label, color }: { value: number; min: number; max: number; label: string; color: string }) {
  const pct = clamp((value - min) / (max - min), 0, 1);
  const angle = -135 + pct * 270;
  const r = 46;
  const cx = 60;
  const cy = 60;

  function polarToXY(deg: number): { x: number; y: number } {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }
  const startPt = polarToXY(-135);
  const endPt = polarToXY(135);

  function arcPath(startDeg: number, endDeg: number) {
    const s = polarToXY(startDeg);
    const e = polarToXY(endDeg);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  }

  return (
    <div className={styles.gaugeWrap}>
      <svg viewBox="0 0 120 90" className={styles.gaugeSvg}>
        <path d={arcPath(-135, 135)} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" strokeLinecap="round" />
        <path d={arcPath(-135, -135 + pct * 270)} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" />
        <line
          x1={cx} y1={cy}
          x2={cx + (r - 10) * Math.cos(((angle - 90) * Math.PI) / 180)}
          y2={cy + (r - 10) * Math.sin(((angle - 90) * Math.PI) / 180)}
          stroke={color} strokeWidth="2" strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={4} fill={color} />
      </svg>
      <div className={styles.gaugeValue} style={{ color }}>{label}</div>
    </div>
  );
}

function SignalBadge({ signal }: { signal: OracleVerdict['signal'] }) {
  const cfg = {
    'STRONG BUY': { bg: '#064e3b', border: '#10b981', text: '#6ee7b7', icon: <TrendingUp size={18} /> },
    'BUY': { bg: '#052e16', border: '#22c55e', text: '#86efac', icon: <TrendingUp size={18} /> },
    'NEUTRAL': { bg: '#1c1917', border: '#78716c', text: '#d4c5b0', icon: <Activity size={18} /> },
    'SELL': { bg: '#3b0a0a', border: '#ef4444', text: '#fca5a5', icon: <TrendingDown size={18} /> },
    'STRONG SELL': { bg: '#450a0a', border: '#dc2626', text: '#f87171', icon: <TrendingDown size={18} /> },
  }[signal];
  return (
    <div className={styles.signalBadge} style={{ background: cfg.bg, borderColor: cfg.border, color: cfg.text }}>
      {cfg.icon}
      <span>{signal}</span>
    </div>
  );
}

function ScoreBar({ label, value, weight }: { label: string; value: number; weight: number }) {
  const pct = ((value + 1) / 2) * 100;
  const color = value > 0.2 ? '#10b981' : value < -0.2 ? '#ef4444' : '#f59e0b';
  return (
    <div className={styles.scoreBarWrap}>
      <div className={styles.scoreBarHeader}>
        <span>{label}</span>
        <span style={{ color }}>{value > 0 ? '+' : ''}{(value * 100).toFixed(0)}%</span>
        <span className={styles.scoreWeight}>w:{weight}%</span>
      </div>
      <div className={styles.scoreBarTrack}>
        <div className={styles.scoreBarFill} style={{ width: `${pct}%`, background: color }} />
        <div className={styles.scoreBarMid} />
      </div>
    </div>
  );
}

function IndicatorCard({ label, value, signal, children }: {
  label: string; value: string; signal: 'bullish' | 'bearish' | 'neutral'; children?: React.ReactNode;
}) {
  const color = signal === 'bullish' ? '#10b981' : signal === 'bearish' ? '#ef4444' : '#f59e0b';
  const Icon = signal === 'bullish' ? TrendingUp : signal === 'bearish' ? TrendingDown : Activity;
  return (
    <div className={styles.indicatorCard}>
      <div className={styles.indicatorHeader}>
        <span className={styles.indicatorLabel}>{label}</span>
        <span className={styles.indicatorSignal} style={{ color }}>
          <Icon size={12} /> {signal.toUpperCase()}
        </span>
      </div>
      <div className={styles.indicatorValue} style={{ color }}>{value}</div>
      {children}
    </div>
  );
}

const CUSTOM_TOOLTIP = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: {p.name === 'volume' ? fmtUSD(p.value) : `$${p.value?.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
        </p>
      ))}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

export default function BitcoinOracle() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const [current, setCurrent] = useState<CurrentMarket | null>(null);
  const [chart, setChart] = useState<ChartPoint[]>([]);
  const [tech, setTech] = useState<TechnicalSignals | null>(null);
  const [onChain, setOnChain] = useState<OnChainMetrics | null>(null);
  const [sentiment, setSentiment] = useState<SentimentData | null>(null);
  const [verdict, setVerdict] = useState<OracleVerdict | null>(null);
  const [projections, setProjections] = useState<Projections | null>(null);
  const [macdData, setMacdData] = useState<{ date: string; histogram: number; macd: number; signal: number }[]>([]);
  const [zones, setZones] = useState<ZoneData | null>(null);
  const [longTerm, setLongTerm] = useState<LongTermProjections | null>(null);

  const [activeTab, setActiveTab] = useState<'technical' | 'onchain' | 'sentiment'>('technical');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [hist, cur, fg] = await Promise.all([
        fetchBTCHistory(),
        fetchBTCCurrent(),
        fetchFearGreed(),
      ]);

      setCurrent(cur);
      setSentiment(fg);

      const prices = hist.prices.map(p => p[1]);
      const vols = hist.total_volumes.map(p => p[1]);
      const dates = hist.prices.map(p =>
        new Date(p[0]).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })
      );

      // Technical indicators
      const sma50 = sma(prices, 50);
      const sma200 = sma(prices, 200);
      const ema21 = ema(prices, 21);
      const e12 = ema(prices, 12);
      const e26 = ema(prices, 26);
      const macdLine = prices.map((_, i) => (!isNaN(e12[i]) && !isNaN(e26[i])) ? e12[i] - e26[i] : NaN);
      const validMacd = macdLine.filter(v => !isNaN(v));
      const signalLine = ema(validMacd, 9);

      // Build chart data
      const chartPoints: ChartPoint[] = dates.map((date, i) => {
        const bb = i >= 19 ? bollingerBands(prices.slice(0, i + 1), 20) : null;
        return {
          date,
          price: Math.round(prices[i]),
          volume: vols[i],
          ma50: !isNaN(sma50[i]) ? Math.round(sma50[i]) : undefined,
          ma200: !isNaN(sma200[i]) ? Math.round(sma200[i]) : undefined,
          ema21: !isNaN(ema21[i]) ? Math.round(ema21[i]) : undefined,
          bbUpper: bb ? Math.round(bb.upper) : undefined,
          bbMiddle: bb ? Math.round(bb.middle) : undefined,
          bbLower: bb ? Math.round(bb.lower) : undefined,
        };
      });
      setChart(chartPoints.slice(-120)); // last 120 days

      // Build MACD chart data
      const macdOffset = macdLine.filter(v => !isNaN(v)).length;
      const macdStartIdx = prices.length - macdOffset;
      const macdChartData = validMacd.slice(-60).map((m, i) => {
        const sigIdx = signalLine.length - validMacd.slice(-60).length + i;
        const sig = signalLine[sigIdx] ?? 0;
        const absIdx = macdStartIdx + validMacd.length - validMacd.slice(-60).length + i;
        return {
          date: dates[absIdx] ?? '',
          histogram: parseFloat((m - sig).toFixed(2)),
          macd: parseFloat(m.toFixed(2)),
          signal: parseFloat(sig.toFixed(2)),
        };
      });
      setMacdData(macdChartData);

      // Compute indicators
      const curRSI = rsi(prices);
      const curMacd = macd(prices);
      const curBB = bollingerBands(prices);
      const curPrice = cur.price;
      const curMa50 = sma50[sma50.length - 1];
      const curMa200 = sma200[sma200.length - 1];
      const curEma21 = ema21[ema21.length - 1];

      const bbPos = (curPrice - curBB.lower) / (curBB.upper - curBB.lower);
      const bbWidth = (curBB.upper - curBB.lower) / curBB.middle;

      const rsiScore = scoreRSI(curRSI);
      const macdScore = scoreMACD(curMacd.macd, curMacd.signal);
      const bbScore = scoreBB(curPrice, curBB.upper, curBB.lower, curBB.middle);
      const maScore = scoreMAs(curPrice, curMa50, curMa200);
      const techScore = rsiScore * 0.3 + macdScore * 0.3 + bbScore * 0.2 + maScore * 0.2;

      const techData: TechnicalSignals = {
        rsi: curRSI,
        rsiScore,
        macd: curMacd.macd,
        macdSignalLine: curMacd.signal,
        macdHistogram: curMacd.histogram,
        macdScore,
        bbUpper: curBB.upper,
        bbMiddle: curBB.middle,
        bbLower: curBB.lower,
        bbPosition: bbPos,
        bbWidth,
        bbScore,
        ma50: curMa50,
        ma200: curMa200,
        ema21: curEma21,
        goldenCross: curMa50 > curMa200,
        maScore,
        technicalScore: clamp(techScore, -1, 1),
      };
      setTech(techData);

      // Zone analysis (buy/sell zones from historical data)
      setZones(computeZones(prices, dates, cur.price, techData));

      // On-chain (estimated)
      const avg200Price = prices.reduce((a, b) => a + b, 0) / prices.length;
      const realizedPriceEst = avg200Price * 0.88;
      const mvrvEst = curPrice / realizedPriceEst;

      let mvrvZone = 'Valor Justo';
      if (mvrvEst < 1) mvrvZone = 'Infravalorado';
      else if (mvrvEst < 1.5) mvrvZone = 'Acumulación';
      else if (mvrvEst < 2.5) mvrvZone = 'Valor Justo';
      else if (mvrvEst < 3.5) mvrvZone = 'Sobrevalorado';
      else mvrvZone = 'Zona de Euforia';

      // S2F
      const circulatingSupply = 19_750_000;
      const annualFlow = 144 * 365 * 3.125;
      const s2fRatio = circulatingSupply / annualFlow;
      const s2fModelPrice = Math.exp(3.31 * Math.log(s2fRatio) - 1.84);
      const s2fPremium = (curPrice - s2fModelPrice) / s2fModelPrice;

      // Hash Ribbon proxy: if price is above 90-day avg → miners healthy
      const avg90 = prices.slice(-90).reduce((a, b) => a + b, 0) / 90;
      const hashRibbonScore = curPrice > avg90 ? 0.7 : curPrice > avg90 * 0.85 ? 0 : -0.7;
      const hashRibbonStatus = curPrice > avg90 ? 'Mineros Rentables' : curPrice > avg90 * 0.85 ? 'Presión Moderada' : 'Capitulación Minera';

      const mvrvScore = scoreMVRV(mvrvEst);
      const s2fScore = scoreS2F(s2fPremium);
      const ocScore = mvrvScore * 0.4 + s2fScore * 0.3 + hashRibbonScore * 0.3;

      setOnChain({
        mvrvEstimate: mvrvEst,
        mvrvZone,
        mvrvScore,
        s2f: s2fRatio,
        s2fModelPrice,
        s2fPremium,
        s2fScore,
        hashRibbonStatus,
        hashRibbonScore,
        onChainScore: clamp(ocScore, -1, 1),
      });

      // Composite score
      const composite = clamp(techScore * 0.5 + ocScore * 0.25 + fg.sentimentScore * 0.25, -1, 1);
      const confidence = Math.round(50 + Math.abs(composite) * 50);

      setVerdict({
        technicalScore: clamp(techScore, -1, 1),
        onChainScore: clamp(ocScore, -1, 1),
        sentimentScore: fg.sentimentScore,
        compositeScore: composite,
        signal: mapSignal(composite),
        confidence,
      });

      // Price projections
      const vol = annualizedVol(prices);
      const dailyVol = vol / Math.sqrt(252);
      const drift = composite * 0.0015;

      const proj = (days: number, sigma: number) =>
        Math.round(curPrice * Math.exp(drift * days + sigma * dailyVol * Math.sqrt(days)));

      setProjections({
        bear: { d7: proj(7, -1.5), d30: proj(30, -1.5), d90: proj(90, -1.5) },
        base: { d7: proj(7, 0), d30: proj(30, 0), d90: proj(90, 0) },
        bull: { d7: proj(7, 1.5), d30: proj(30, 1.5), d90: proj(90, 1.5) },
      });

      // Long-term 10-year projections
      setLongTerm(computeLongTermProjections(curPrice, composite));

      setLastUpdate(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ─── Render ─────────────────────────────────────────────────────────────────

  if (loading) return (
    <div className={styles.loadingWrap}>
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}>
        <BarChart2 size={48} style={{ color: '#f7931a' }} />
      </motion.div>
      <p>Consultando el Oráculo de Bitcoin...</p>
    </div>
  );

  if (error) return (
    <div className={styles.errorWrap}>
      <AlertTriangle size={48} style={{ color: '#ef4444' }} />
      <h3>Error al cargar datos</h3>
      <p>{error}</p>
      <button className={styles.retryBtn} onClick={load}>Reintentar</button>
    </div>
  );

  if (!current || !tech || !onChain || !sentiment || !verdict || !projections) return null;

  const signalColors: Record<string, string> = {
    'STRONG BUY': '#10b981', 'BUY': '#22c55e', 'NEUTRAL': '#f59e0b', 'SELL': '#ef4444', 'STRONG SELL': '#dc2626',
  };
  const verdictColor = signalColors[verdict.signal];

  return (
    <div className={styles.container}>

      {/* ── Header ── */}
      <motion.div className={styles.header} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={styles.headerLeft}>
          <div className={styles.btcLogo}>
            <span style={{ color: '#f7931a', fontSize: '2rem' }}>₿</span>
          </div>
          <div>
            <h1 className={styles.pageTitle}>Oráculo Bitcoin</h1>
            <p className={styles.pageSubtitle}>Análisis profesional multi-indicador en tiempo real</p>
          </div>
        </div>
        <div className={styles.headerRight}>
          {lastUpdate && (
            <span className={styles.lastUpdate}>
              <Clock size={12} /> {lastUpdate.toLocaleTimeString('es-ES')}
            </span>
          )}
          <button className={styles.refreshBtn} onClick={load}>
            <RefreshCw size={16} /> Actualizar
          </button>
        </div>
      </motion.div>

      {/* ── Price Bar ── */}
      <motion.div className={styles.priceBar} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <div className={styles.priceMain}>
          <span className={styles.btcPrice}>{fmtUSD(current.price)}</span>
          <span className={styles.change24h} style={{ color: current.change24h >= 0 ? '#10b981' : '#ef4444' }}>
            {current.change24h >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {current.change24h >= 0 ? '+' : ''}{current.change24h.toFixed(2)}%
          </span>
        </div>
        <div className={styles.priceMeta}>
          <div className={styles.metaItem}><span>Cap. Mercado</span><strong>{fmtUSD(current.marketCap)}</strong></div>
          <div className={styles.metaItem}><span>Volumen 24h</span><strong>{fmtUSD(current.volume24h)}</strong></div>
          <div className={styles.metaItem}><span>Máximo 24h</span><strong>{fmtUSD(current.high24h)}</strong></div>
          <div className={styles.metaItem}><span>Mínimo 24h</span><strong>{fmtUSD(current.low24h)}</strong></div>
          <div className={styles.metaItem}><span>ATH</span><strong>{fmtUSD(current.ath)}</strong></div>
        </div>
      </motion.div>

      {/* ── Oracle Verdict ── */}
      <motion.div className={styles.verdictCard} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}>
        <div className={styles.verdictLeft}>
          <div className={styles.verdictTitle}>
            <Brain size={20} style={{ color: verdictColor }} />
            <span>Veredicto del Oráculo</span>
          </div>
          <div className={styles.verdictScore} style={{ color: verdictColor }}>
            {(verdict.compositeScore * 100).toFixed(0)}
            <span className={styles.verdictScoreUnit}>/ 100</span>
          </div>
          <SignalBadge signal={verdict.signal} />
          <div className={styles.confidenceWrap}>
            <span>Confianza del modelo</span>
            <div className={styles.confidenceBar}>
              <div className={styles.confidenceFill} style={{ width: `${verdict.confidence}%`, background: verdictColor }} />
            </div>
            <span style={{ color: verdictColor }}>{verdict.confidence}%</span>
          </div>
        </div>

        <div className={styles.verdictRight}>
          <ScoreBar label="Indicadores Técnicos" value={verdict.technicalScore} weight={50} />
          <ScoreBar label="Métricas On-Chain" value={verdict.onChainScore} weight={25} />
          <ScoreBar label="Sentimiento & FG" value={verdict.sentimentScore} weight={25} />
          <div className={styles.compositeRow}>
            <span>Score Compuesto</span>
            <div className={styles.compositeBar}>
              <div
                className={styles.compositeFill}
                style={{
                  width: `${Math.abs(verdict.compositeScore) * 50}%`,
                  left: verdict.compositeScore >= 0 ? '50%' : `${50 - Math.abs(verdict.compositeScore) * 50}%`,
                  background: verdictColor,
                }}
              />
              <div className={styles.compositeMid} />
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Price Chart ── */}
      <motion.div className={styles.chartCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <div className={styles.cardHeader}>
          <h3>Gráfico de Precio — 120 Días</h3>
          <div className={styles.chartLegend}>
            <span><span className={styles.dot} style={{ background: '#f7931a' }} /> Precio</span>
            <span><span className={styles.dot} style={{ background: '#3b82f6' }} /> MA50</span>
            <span><span className={styles.dot} style={{ background: '#8b5cf6' }} /> MA200</span>
            <span><span className={styles.dot} style={{ background: '#06b6d4' }} /> EMA21</span>
            <span><span className={styles.dot} style={{ background: 'rgba(100,116,139,0.4)' }} /> BB</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart data={chart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} interval={19} />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fontSize: 10, fill: '#64748b' }}
              tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
              width={55}
            />
            <Tooltip content={<CUSTOM_TOOLTIP />} />
            <Area dataKey="bbUpper" name="BB Superior" stroke="none" fill="rgba(100,116,139,0.12)" connectNulls />
            <Area dataKey="bbLower" name="BB Inferior" stroke="none" fill="#0a0b0d" connectNulls />
            <Line dataKey="ma200" name="MA200" stroke="#8b5cf6" strokeWidth={1.5} dot={false} connectNulls />
            <Line dataKey="ma50" name="MA50" stroke="#3b82f6" strokeWidth={1.5} dot={false} connectNulls />
            <Line dataKey="ema21" name="EMA21" stroke="#06b6d4" strokeWidth={1} dot={false} connectNulls strokeDasharray="4 2" />
            <Line dataKey="price" name="BTC" stroke="#f7931a" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </motion.div>

      {/* ── Tabs ── */}
      <div className={styles.tabs}>
        {(['technical', 'onchain', 'sentiment'] as const).map(tab => (
          <button
            key={tab}
            className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'technical' && <><Activity size={14} /> Indicadores Técnicos</>}
            {tab === 'onchain' && <><Zap size={14} /> Métricas On-Chain</>}
            {tab === 'sentiment' && <><Brain size={14} /> Sentimiento & S2F</>}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">

        {/* ── Technical Tab ── */}
        {activeTab === 'technical' && (
          <motion.div key="technical" className={styles.tabContent} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className={styles.indicatorsGrid}>

              {/* RSI */}
              <IndicatorCard
                label="RSI (14)"
                value={tech.rsi.toFixed(1)}
                signal={tech.rsi < 40 ? 'bullish' : tech.rsi > 60 ? 'bearish' : 'neutral'}
              >
                <Gauge
                  value={tech.rsi} min={0} max={100}
                  label={tech.rsi < 30 ? 'Sobrevendido' : tech.rsi > 70 ? 'Sobrecomprado' : 'Neutro'}
                  color={tech.rsi < 40 ? '#10b981' : tech.rsi > 60 ? '#ef4444' : '#f59e0b'}
                />
                <div className={styles.indicatorNote}>
                  {tech.rsi < 30 && <><CheckCircle size={12} color="#10b981" /> Zona de sobrevendido — posible rebote</>}
                  {tech.rsi > 70 && <><AlertTriangle size={12} color="#ef4444" /> Sobrecomprado — precaución</>}
                  {tech.rsi >= 30 && tech.rsi <= 70 && <><Info size={12} color="#f59e0b" /> Zona neutral — sin señal clara</>}
                </div>
              </IndicatorCard>

              {/* MACD */}
              <IndicatorCard
                label="MACD (12,26,9)"
                value={tech.macd.toFixed(0)}
                signal={tech.macdHistogram > 0 ? 'bullish' : 'bearish'}
              >
                <div className={styles.macdMini}>
                  <ResponsiveContainer width="100%" height={80}>
                    <ComposedChart data={macdData.slice(-40)} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="2 2" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="date" hide />
                      <YAxis hide />
                      <Tooltip content={({ active, payload }) => active && payload?.length ? (
                        <div className={styles.tooltip} style={{ fontSize: '10px', padding: '4px 8px' }}>
                          <p style={{ color: '#f59e0b' }}>MACD: {payload[0]?.value}</p>
                        </div>
                      ) : null} />
                      <ReferenceLine y={0} stroke="rgba(255,255,255,0.15)" />
                      <Bar dataKey="histogram" name="Histograma"
                        fill={tech.macdHistogram > 0 ? '#10b981' : '#ef4444'}
                      />
                      <Line dataKey="macd" stroke="#f7931a" dot={false} strokeWidth={1} />
                      <Line dataKey="signal" stroke="#3b82f6" dot={false} strokeWidth={1} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
                <div className={styles.macdValues}>
                  <span>MACD: <strong style={{ color: '#f7931a' }}>{tech.macd.toFixed(0)}</strong></span>
                  <span>Señal: <strong style={{ color: '#3b82f6' }}>{tech.macdSignalLine.toFixed(0)}</strong></span>
                  <span>Hist: <strong style={{ color: tech.macdHistogram > 0 ? '#10b981' : '#ef4444' }}>{tech.macdHistogram.toFixed(0)}</strong></span>
                </div>
              </IndicatorCard>

              {/* Bollinger Bands */}
              <IndicatorCard
                label="Bandas de Bollinger (20,2)"
                value={`${(tech.bbPosition * 100).toFixed(0)}%`}
                signal={tech.bbPosition < 0.3 ? 'bullish' : tech.bbPosition > 0.7 ? 'bearish' : 'neutral'}
              >
                <div className={styles.bbVisual}>
                  <div className={styles.bbBand}>
                    <div className={styles.bbFill} style={{ height: `${clamp(tech.bbPosition, 0, 1) * 100}%` }} />
                    <div className={styles.bbPointer} style={{ bottom: `${clamp(tech.bbPosition, 0, 1) * 100}%` }} />
                  </div>
                  <div className={styles.bbLabels}>
                    <span>Superior: {fmtUSD(tech.bbUpper)}</span>
                    <span>Media: {fmtUSD(tech.bbMiddle)}</span>
                    <span>Inferior: {fmtUSD(tech.bbLower)}</span>
                  </div>
                </div>
                <div className={styles.indicatorNote}>
                  <Info size={12} color="#64748b" />
                  Ancho de banda: {(tech.bbWidth * 100).toFixed(1)}%
                  {tech.bbWidth < 0.05 ? ' — Compresión (breakout inminente)' : tech.bbWidth > 0.15 ? ' — Alta volatilidad' : ' — Volatilidad normal'}
                </div>
              </IndicatorCard>

              {/* Moving Averages */}
              <IndicatorCard
                label="Medias Móviles"
                value={tech.goldenCross ? 'Golden Cross ✓' : 'Death Cross ✗'}
                signal={tech.goldenCross ? 'bullish' : 'bearish'}
              >
                <div className={styles.maList}>
                  <div className={styles.maRow}>
                    <span>EMA 21</span>
                    <span style={{ color: current.price > tech.ema21 ? '#10b981' : '#ef4444' }}>
                      {fmtUSD(tech.ema21)}
                      {current.price > tech.ema21 ? ' ↑' : ' ↓'}
                    </span>
                  </div>
                  <div className={styles.maRow}>
                    <span>MA 50</span>
                    <span style={{ color: current.price > tech.ma50 ? '#10b981' : '#ef4444' }}>
                      {fmtUSD(tech.ma50)}
                      {current.price > tech.ma50 ? ' ↑' : ' ↓'}
                    </span>
                  </div>
                  <div className={styles.maRow}>
                    <span>MA 200</span>
                    <span style={{ color: current.price > tech.ma200 ? '#10b981' : '#ef4444' }}>
                      {fmtUSD(tech.ma200)}
                      {current.price > tech.ma200 ? ' ↑' : ' ↓'}
                    </span>
                  </div>
                </div>
                <div className={styles.indicatorNote}>
                  {tech.goldenCross
                    ? <><CheckCircle size={12} color="#10b981" /> MA50 sobre MA200 — tendencia alcista de largo plazo</>
                    : <><AlertTriangle size={12} color="#ef4444" /> MA50 bajo MA200 — tendencia bajista de largo plazo</>}
                </div>
              </IndicatorCard>
            </div>
          </motion.div>
        )}

        {/* ── On-Chain Tab ── */}
        {activeTab === 'onchain' && (
          <motion.div key="onchain" className={styles.tabContent} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className={styles.disclaimer}>
              <Info size={14} />
              <span>MVRV y Hash Ribbon son estimaciones derivadas de datos de precio. Para valores exactos se requieren datos on-chain de Glassnode/CryptoQuant.</span>
            </div>
            <div className={styles.indicatorsGrid}>

              {/* MVRV */}
              <IndicatorCard
                label="MVRV Estimado"
                value={onChain.mvrvEstimate.toFixed(2)}
                signal={onChain.mvrvScore > 0.2 ? 'bullish' : onChain.mvrvScore < -0.2 ? 'bearish' : 'neutral'}
              >
                <Gauge
                  value={clamp(onChain.mvrvEstimate, 0, 5)} min={0} max={5}
                  label={onChain.mvrvZone}
                  color={onChain.mvrvScore > 0.2 ? '#10b981' : onChain.mvrvScore < -0.2 ? '#ef4444' : '#f59e0b'}
                />
                <div className={styles.mvrvZones}>
                  {[
                    { range: '< 1.0', label: 'Infravalorado', color: '#10b981' },
                    { range: '1.0–2.5', label: 'Valor Justo', color: '#f59e0b' },
                    { range: '2.5–3.5', label: 'Sobrevalorado', color: '#f97316' },
                    { range: '> 3.5', label: 'Euforia', color: '#ef4444' },
                  ].map(z => (
                    <div key={z.range} className={styles.mvrvZoneRow}>
                      <span className={styles.mvrvDot} style={{ background: z.color }} />
                      <span>{z.range}</span>
                      <span style={{ color: z.color }}>{z.label}</span>
                    </div>
                  ))}
                </div>
              </IndicatorCard>

              {/* Hash Ribbon */}
              <IndicatorCard
                label="Hash Ribbon (Proxy)"
                value={onChain.hashRibbonStatus}
                signal={onChain.hashRibbonScore > 0 ? 'bullish' : onChain.hashRibbonScore < 0 ? 'bearish' : 'neutral'}
              >
                <div className={styles.hashRibbonVisual}>
                  <div className={styles.hashMeter}>
                    <div
                      className={styles.hashFill}
                      style={{
                        width: `${clamp((onChain.hashRibbonScore + 1) / 2 * 100, 0, 100)}%`,
                        background: onChain.hashRibbonScore > 0 ? '#10b981' : '#ef4444',
                      }}
                    />
                  </div>
                </div>
                <div className={styles.indicatorNote} style={{ marginTop: '0.75rem' }}>
                  <Info size={12} color="#64748b" />
                  Basado en la relación precio/MA90. Si el precio supera la MA90, los mineros operan con margen positivo.
                </div>
                <div className={styles.maList} style={{ marginTop: '0.5rem' }}>
                  <div className={styles.maRow}>
                    <span>Precio Actual</span>
                    <span>{fmtUSD(current.price)}</span>
                  </div>
                  <div className={styles.maRow}>
                    <span>MA 90</span>
                    <span style={{ color: current.price > (chart[chart.length - 1]?.ma50 ?? current.price) ? '#10b981' : '#f59e0b' }}>
                      {fmtUSD(chart.slice(-90).reduce((a, b) => a + b.price, 0) / Math.min(90, chart.length))}
                    </span>
                  </div>
                </div>
              </IndicatorCard>

              {/* S2F */}
              <IndicatorCard
                label="Modelo Stock-to-Flow"
                value={`SF = ${onChain.s2f.toFixed(0)}`}
                signal={onChain.s2fScore > 0.2 ? 'bullish' : onChain.s2fScore < -0.2 ? 'bearish' : 'neutral'}
              >
                <div className={styles.s2fGrid}>
                  <div className={styles.s2fRow}>
                    <span>Ratio SF</span>
                    <strong>{onChain.s2f.toFixed(1)}</strong>
                  </div>
                  <div className={styles.s2fRow}>
                    <span>Precio Modelo S2F</span>
                    <strong>{fmtUSD(onChain.s2fModelPrice)}</strong>
                  </div>
                  <div className={styles.s2fRow}>
                    <span>Precio Actual</span>
                    <strong>{fmtUSD(current.price)}</strong>
                  </div>
                  <div className={styles.s2fRow}>
                    <span>Prima/Descuento</span>
                    <strong style={{ color: onChain.s2fPremium < 0 ? '#10b981' : '#ef4444' }}>
                      {onChain.s2fPremium >= 0 ? '+' : ''}{(onChain.s2fPremium * 100).toFixed(1)}%
                    </strong>
                  </div>
                </div>
                <div className={styles.indicatorNote}>
                  <Info size={12} color="#64748b" />
                  El modelo S2F de PlanB. {onChain.s2fPremium < -0.2 ? 'Precio muy por debajo del modelo — posible infravaloración.' : onChain.s2fPremium > 0.2 ? 'Precio por encima del modelo — posible sobrevaloración.' : 'Precio cercano al modelo.'}
                </div>
              </IndicatorCard>

              {/* RHODL Proxy */}
              <IndicatorCard
                label="RHODL Ratio (Estimado)"
                value={onChain.mvrvEstimate < 1.5 ? 'Acumulación' : onChain.mvrvEstimate < 2.5 ? 'Transición' : 'Distribución'}
                signal={onChain.mvrvEstimate < 1.5 ? 'bullish' : onChain.mvrvEstimate < 2.5 ? 'neutral' : 'bearish'}
              >
                <div className={styles.indicatorNote} style={{ marginTop: '0.5rem', lineHeight: 1.6 }}>
                  <Info size={12} color="#64748b" />
                  El RHODL compara acumuladores históricos vs especuladores recientes.
                  Estimado en base a la dinámica MVRV actual: cuando MVRV {'<'} 1.5, los holders de largo plazo dominan (señal alcista).
                </div>
                <div className={styles.rhodlMeter}>
                  <div className={styles.rhodlFill} style={{
                    width: `${clamp(onChain.mvrvEstimate / 5, 0, 1) * 100}%`,
                    background: onChain.mvrvEstimate < 1.5 ? '#10b981' : onChain.mvrvEstimate < 2.5 ? '#f59e0b' : '#ef4444',
                  }} />
                </div>
                <div className={styles.rhodlLabels}>
                  <span style={{ color: '#10b981' }}>Acumulación</span>
                  <span style={{ color: '#f59e0b' }}>Transición</span>
                  <span style={{ color: '#ef4444' }}>Distribución</span>
                </div>
              </IndicatorCard>

            </div>
          </motion.div>
        )}

        {/* ── Sentiment Tab ── */}
        {activeTab === 'sentiment' && (
          <motion.div key="sentiment" className={styles.tabContent} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className={styles.sentimentGrid}>

              {/* Fear & Greed Gauge */}
              <div className={styles.fgCard}>
                <h4>Índice de Miedo y Avaricia</h4>
                <Gauge
                  value={sentiment.current} min={0} max={100}
                  label={`${sentiment.current} — ${sentiment.label}`}
                  color={sentiment.current < 25 ? '#10b981' : sentiment.current < 45 ? '#22c55e' : sentiment.current < 55 ? '#f59e0b' : sentiment.current < 75 ? '#f97316' : '#ef4444'}
                />
                <div className={styles.fgZones}>
                  {[
                    { range: '0–25', label: 'Miedo Extremo', color: '#10b981', note: 'Oportunidad histórica de compra' },
                    { range: '25–45', label: 'Miedo', color: '#22c55e', note: 'Mercado pesimista' },
                    { range: '45–55', label: 'Neutro', color: '#f59e0b', note: 'Sin señal clara' },
                    { range: '55–75', label: 'Avaricia', color: '#f97316', note: 'Mercado optimista' },
                    { range: '75–100', label: 'Avaricia Extrema', color: '#ef4444', note: 'Zona de techo potencial' },
                  ].map(z => (
                    <div key={z.range} className={`${styles.fgZoneRow} ${
                      (z.range === '0–25' && sentiment.current <= 25) ||
                      (z.range === '25–45' && sentiment.current > 25 && sentiment.current <= 45) ||
                      (z.range === '45–55' && sentiment.current > 45 && sentiment.current <= 55) ||
                      (z.range === '55–75' && sentiment.current > 55 && sentiment.current <= 75) ||
                      (z.range === '75–100' && sentiment.current > 75) ? styles.fgZoneActive : ''
                    }`}>
                      <span style={{ color: z.color }}>● {z.label}</span>
                      <span className={styles.fgRange}>{z.range}</span>
                      <span className={styles.fgNote}>{z.note}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* F&G History Chart */}
              <div className={styles.fgHistoryCard}>
                <h4>Historial F&G — 30 Días</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={sentiment.history} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fgGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f7931a" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f7931a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#64748b' }} interval={6} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#64748b' }} width={28} />
                    <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                      <div className={styles.tooltip}>
                        <p>{label}</p>
                        <p style={{ color: '#f7931a' }}>F&G: {payload[0]?.value} — {(payload[0]?.payload as FearGreedPoint).label}</p>
                      </div>
                    ) : null} />
                    <ReferenceLine y={25} stroke="#10b981" strokeDasharray="3 3" label={{ value: 'Miedo', fill: '#10b981', fontSize: 9 }} />
                    <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Avaricia', fill: '#ef4444', fontSize: 9 }} />
                    <Area dataKey="value" stroke="#f7931a" fill="url(#fgGrad)" strokeWidth={2} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Buy / Sell Zones ── */}
      {zones && (
        <motion.div className={styles.zonesSection} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
          <div className={styles.cardHeader}>
            <h3><Target size={18} /> Zonas Históricas de Compra y Venta</h3>
            <span className={styles.projectionNote}>
              Análisis de {zones.totalBuySignals} señales de compra y {zones.totalSellSignals} señales de venta en 200 días
            </span>
          </div>

          {/* Zone Status + Distances */}
          <div className={styles.zoneStatusRow}>
            <div className={styles.zoneStatusCard} style={{ borderColor: zones.zoneColor, background: `${zones.zoneColor}10` }}>
              <span className={styles.zoneStatusLabel}>Zona Actual</span>
              <span className={styles.zoneStatusValue} style={{ color: zones.zoneColor }}>{zones.zoneLabel}</span>
            </div>
            <div className={styles.zoneDistCard}>
              <div className={styles.zoneDistItem}>
                <TrendingDown size={14} color="#10b981" />
                <span>Soporte más cercano</span>
                <strong style={{ color: '#10b981' }}>{fmtUSD(zones.nearestSupport)}</strong>
                <span className={styles.zoneDistPct} style={{ color: '#10b981' }}>−{zones.distToSupport.toFixed(1)}%</span>
              </div>
              <div className={styles.zoneDistDivider} />
              <div className={styles.zoneDistItem}>
                <TrendingUp size={14} color="#ef4444" />
                <span>Resistencia más cercana</span>
                <strong style={{ color: '#ef4444' }}>{fmtUSD(zones.nearestResistance)}</strong>
                <span className={styles.zoneDistPct} style={{ color: '#ef4444' }}>+{zones.distToResistance.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          {/* Zone Chart — price with buy/sell zone bands and signal markers */}
          <div className={styles.zoneChartWrap}>
            <p className={styles.zoneChartTitle}>Señales Históricas sobre Precio (120 días) — 🟢 Compra · 🔴 Venta</p>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={zones.zoneChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} interval={19} />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
                  width={55}
                />
                <Tooltip content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0]?.payload as ZoneChartPoint;
                  return (
                    <div className={styles.tooltip}>
                      <p className={styles.tooltipLabel}>{label}</p>
                      <p style={{ color: '#f7931a' }}>Precio: {fmtUSD(d.price)}</p>
                      {d.buyDot && <p style={{ color: '#10b981' }}>🟢 Señal de COMPRA activa</p>}
                      {d.sellDot && <p style={{ color: '#ef4444' }}>🔴 Señal de VENTA activa</p>}
                    </div>
                  );
                }} />

                {/* Historical buy zones as green bands */}
                {zones.histBuyZones.map((z, i) => (
                  <ReferenceArea key={`bz${i}`} y1={z.lower} y2={z.upper} fill="rgba(16,185,129,0.10)" fillOpacity={1} />
                ))}
                {/* Historical sell zones as red bands */}
                {zones.histSellZones.map((z, i) => (
                  <ReferenceArea key={`sz${i}`} y1={z.lower} y2={z.upper} fill="rgba(239,68,68,0.10)" fillOpacity={1} />
                ))}

                {/* Key technical levels as reference lines */}
                <ReferenceLine y={tech!.ma200} stroke="#8b5cf6" strokeDasharray="4 3" strokeWidth={1.5}
                  label={{ value: 'MA200', fill: '#8b5cf6', fontSize: 9, position: 'insideTopRight' }} />
                <ReferenceLine y={tech!.ma50} stroke="#3b82f6" strokeDasharray="4 3" strokeWidth={1}
                  label={{ value: 'MA50', fill: '#3b82f6', fontSize: 9, position: 'insideTopRight' }} />
                <ReferenceLine y={current!.price} stroke="rgba(255,255,255,0.4)" strokeDasharray="6 3" strokeWidth={1.5}
                  label={{ value: 'Actual', fill: '#94a3b8', fontSize: 9, position: 'insideTopLeft' }} />

                {/* Price area */}
                <Line dataKey="price" stroke="#f7931a" strokeWidth={2} dot={false} name="BTC" />

                {/* Buy signal dots */}
                <Line
                  dataKey="buyDot"
                  stroke="transparent"
                  dot={{ fill: '#10b981', r: 5, strokeWidth: 2, stroke: '#064e3b' }}
                  activeDot={false}
                  name="Señal Compra"
                  connectNulls={false}
                  isAnimationActive={false}
                />
                {/* Sell signal dots */}
                <Line
                  dataKey="sellDot"
                  stroke="transparent"
                  dot={{ fill: '#ef4444', r: 5, strokeWidth: 2, stroke: '#450a0a' }}
                  activeDot={false}
                  name="Señal Venta"
                  connectNulls={false}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Two-column: Key Levels + Fibonacci */}
          <div className={styles.zoneColumnsWrap}>

            {/* Key Levels — vertical price ladder */}
            <div className={styles.levelsColumn}>
              <h4 className={styles.columnTitle}>Niveles Clave de Soporte y Resistencia</h4>
              <div className={styles.levelsLadder}>
                {zones.levels.map((lv, i) => {
                  const distPct = ((lv.price - current!.price) / current!.price) * 100;
                  const isAbove = lv.price > current!.price;
                  const color = lv.type === 'resistance' ? '#ef4444' : '#10b981';
                  const isCurrentPrice = Math.abs(distPct) < 0.5;
                  return (
                    <div key={i} className={`${styles.levelRow} ${lv.isCurrent ? styles.levelRowCurrent : ''}`}>
                      <div className={styles.levelStrength}>
                        {Array.from({ length: 5 }).map((_, si) => (
                          <span key={si} className={styles.strengthDot}
                            style={{ background: si < lv.strength ? color : 'rgba(255,255,255,0.1)' }} />
                        ))}
                      </div>
                      <div className={styles.levelPrice} style={{ color: isCurrentPrice ? '#f7931a' : color }}>
                        {fmtUSD(lv.price)}
                      </div>
                      <div className={styles.levelType}>
                        <span className={styles.levelTypeBadge} style={{ background: `${color}18`, color }}>
                          {lv.type === 'resistance' ? '▲ RESIST.' : '▼ SPORTE'}
                        </span>
                        <span className={styles.levelSources}>{lv.sources.slice(0, 2).join(', ')}</span>
                      </div>
                      <div className={styles.levelDist} style={{ color: isAbove ? '#ef4444' : '#10b981' }}>
                        {isAbove ? '+' : ''}{distPct.toFixed(1)}%
                      </div>
                    </div>
                  );
                })}
                {/* Current price line */}
                <div className={styles.currentPriceRow}>
                  <span className={styles.currentPriceLine}>━━━ PRECIO ACTUAL {fmtUSD(current!.price)} ━━━</span>
                </div>
              </div>
            </div>

            {/* Fibonacci Retracements */}
            <div className={styles.fibColumn}>
              <h4 className={styles.columnTitle}>Retrocesos de Fibonacci (200 días)</h4>
              <div className={styles.fibTable}>
                <div className={styles.fibHeader}>
                  <span>Nivel</span>
                  <span>Precio</span>
                  <span>Tipo</span>
                  <span>Distancia</span>
                </div>
                {zones.fibLevels.map((fl, i) => {
                  const distPct = ((fl.price - current!.price) / current!.price) * 100;
                  const color = fl.type === 'resistance' ? '#ef4444' : '#10b981';
                  const isGolden = fl.level.includes('61.8');
                  return (
                    <div key={i} className={`${styles.fibRow} ${isGolden ? styles.fibGolden : ''}`}>
                      <span style={{ color: isGolden ? '#f7931a' : '#94a3b8' }}>{fl.level}</span>
                      <span style={{ color }}>{fmtUSD(fl.price)}</span>
                      <span className={styles.fibTypeBadge} style={{ background: `${color}18`, color }}>
                        {fl.type === 'resistance' ? 'Resist.' : 'Soporte'}
                      </span>
                      <span style={{ color: distPct > 0 ? '#ef4444' : '#10b981' }}>
                        {distPct > 0 ? '+' : ''}{distPct.toFixed(1)}%
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Historical zone summary */}
              <h4 className={styles.columnTitle} style={{ marginTop: '1.25rem' }}>Zonas Históricas con Mayor Actividad</h4>
              <div className={styles.histZonesWrap}>
                {zones.histBuyZones.slice(0, 3).map((z, i) => (
                  <div key={i} className={styles.histZoneRow} style={{ borderLeftColor: '#10b981' }}>
                    <span style={{ color: '#10b981' }}>🟢 COMPRA</span>
                    <span>{fmtUSD(z.lower)} – {fmtUSD(z.upper)}</span>
                    <span className={styles.zoneCount} style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>×{z.count}</span>
                  </div>
                ))}
                {zones.histSellZones.slice(0, 3).map((z, i) => (
                  <div key={i} className={styles.histZoneRow} style={{ borderLeftColor: '#ef4444' }}>
                    <span style={{ color: '#ef4444' }}>🔴 VENTA</span>
                    <span>{fmtUSD(z.lower)} – {fmtUSD(z.upper)}</span>
                    <span className={styles.zoneCount} style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>×{z.count}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </motion.div>
      )}

      {/* ── Price Projections ── */}
      <motion.div className={styles.projectionsCard} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className={styles.cardHeader}>
          <h3><Target size={18} /> Proyecciones de Precio</h3>
          <span className={styles.projectionNote}>Modelo lognormal con señal compuesta + volatilidad histórica</span>
        </div>

        <div className={styles.projGrid}>
          <div className={styles.projHeader}>
            <div />
            <div className={styles.projTimeLabel}>7 Días</div>
            <div className={styles.projTimeLabel}>30 Días</div>
            <div className={styles.projTimeLabel}>90 Días</div>
          </div>

          {[
            { label: 'Escenario Bajista', key: 'bear' as const, color: '#ef4444', icon: <TrendingDown size={14} />, prob: verdict.compositeScore > 0 ? 20 : 40 },
            { label: 'Escenario Base', key: 'base' as const, color: '#f59e0b', icon: <Activity size={14} />, prob: 40 },
            { label: 'Escenario Alcista', key: 'bull' as const, color: '#10b981', icon: <TrendingUp size={14} />, prob: verdict.compositeScore > 0 ? 40 : 20 },
          ].map(row => (
            <div key={row.key} className={styles.projRow}>
              <div className={styles.projScenario} style={{ borderLeftColor: row.color }}>
                <span style={{ color: row.color }}>{row.icon} {row.label}</span>
                <span className={styles.probBadge} style={{ background: `${row.color}22`, color: row.color }}>~{row.prob}%</span>
              </div>
              {(['d7', 'd30', 'd90'] as const).map(period => {
                const proj = projections[row.key][period];
                const pct = ((proj - current.price) / current.price) * 100;
                return (
                  <div key={period} className={styles.projCell} style={{ borderColor: `${row.color}33` }}>
                    <div className={styles.projPrice} style={{ color: row.color }}>{fmtUSD(proj)}</div>
                    <div className={styles.projChange} style={{ color: pct >= 0 ? '#10b981' : '#ef4444' }}>
                      {pct >= 0 ? '+' : ''}{pct.toFixed(1)}%
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className={styles.projDisclaimer}>
          <AlertTriangle size={13} />
          <span>Las proyecciones corto plazo son estimaciones estadísticas (lognormal, ±1.5σ). No constituyen asesoría financiera.</span>
        </div>
      </motion.div>

      {/* ── Long-Term 10-Year Projections ── */}
      {longTerm && (
        <motion.div className={`${styles.projectionsCard} ${styles.ltCard}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <div className={styles.cardHeader}>
            <h3><TrendingUp size={18} /> Proyección a Largo Plazo — 10 Años (2026–2036)</h3>
            <span className={styles.projectionNote}>Modelo CAGR por escenario · Halvings marcados ◆</span>
          </div>

          {/* CAGR assumptions */}
          <div className={styles.ltCagrRow}>
            {[
              { label: 'Bajista', cagr: longTerm.bearCAGR, color: '#ef4444', desc: 'Adopción lenta, presión regulatoria' },
              { label: 'Base', cagr: longTerm.baseCAGR, color: '#f59e0b', desc: 'Adopción institucional moderada + halvings' },
              { label: 'Alcista', cagr: longTerm.bullCAGR, color: '#10b981', desc: 'Adopción masiva, nuevos ATH post-halving' },
            ].map(s => (
              <div key={s.label} className={styles.ltCagrCard} style={{ borderColor: `${s.color}44` }}>
                <span className={styles.ltCagrLabel} style={{ color: s.color }}>{s.label}</span>
                <span className={styles.ltCagrPct} style={{ color: s.color }}>{(s.cagr * 100).toFixed(0)}% CAGR</span>
                <span className={styles.ltCagrDesc}>{s.desc}</span>
              </div>
            ))}
          </div>

          {/* 10-year trajectory chart */}
          <div className={styles.ltChartWrap}>
            <ResponsiveContainer width="100%" height={320}>
              <ComposedChart data={longTerm.points} margin={{ top: 15, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="ltBull" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ltBase" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ltBear" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  tickFormatter={v => v >= 1e6 ? `$${(v/1e6).toFixed(1)}M` : `$${(v/1000).toFixed(0)}k`}
                  width={70}
                />
                <Tooltip content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0]?.payload as LongTermPoint;
                  return (
                    <div className={styles.tooltip}>
                      <p className={styles.tooltipLabel}>{label}{d.isHalving ? ` ◆ ${d.halvingLabel}` : ''}</p>
                      {payload.map((p, i) => (
                        <p key={i} style={{ color: p.color as string }}>
                          {p.name}: {fmtUSD(p.value as number)}
                        </p>
                      ))}
                    </div>
                  );
                }} />
                {/* Halving reference areas */}
                {longTerm.points.filter(p => p.isHalving).map(p => (
                  <ReferenceLine
                    key={p.calYear}
                    x={p.label}
                    stroke="#f7931a"
                    strokeDasharray="5 3"
                    strokeWidth={2}
                    label={{ value: p.halvingLabel, fill: '#f7931a', fontSize: 9, position: 'top' }}
                  />
                ))}
                {/* Current price reference */}
                <ReferenceLine
                  y={current!.price}
                  stroke="rgba(255,255,255,0.2)"
                  strokeDasharray="4 3"
                  label={{ value: 'Precio actual', fill: '#64748b', fontSize: 9, position: 'insideTopLeft' }}
                />
                <Area dataKey="bull" name="Alcista" stroke="#10b981" fill="url(#ltBull)" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
                <Area dataKey="base" name="Base" stroke="#f59e0b" fill="url(#ltBase)" strokeWidth={2} dot={{ r: 3, fill: '#f59e0b' }} />
                <Area dataKey="bear" name="Bajista" stroke="#ef4444" fill="url(#ltBear)" strokeWidth={1.5} dot={{ r: 2.5, fill: '#ef4444' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Year-by-year table */}
          <div className={styles.ltTable}>
            <div className={styles.ltTableHeader}>
              <span>Año</span>
              <span style={{ color: '#ef4444' }}>Bajista (5%)</span>
              <span style={{ color: '#f59e0b' }}>Base ({(longTerm.baseCAGR * 100).toFixed(0)}%)</span>
              <span style={{ color: '#10b981' }}>Alcista (55%)</span>
              <span>×Bull vs Hoy</span>
            </div>
            {longTerm.points.map((pt, i) => {
              const mult = pt.bull / current!.price;
              return (
                <div
                  key={i}
                  className={`${styles.ltTableRow} ${pt.isHalving ? styles.ltHalvingRow : ''}`}
                >
                  <span className={styles.ltYearCell}>
                    {pt.label}
                    {pt.isHalving && <span className={styles.halvingTag}>◆ {pt.halvingLabel}</span>}
                  </span>
                  <span style={{ color: '#ef4444' }}>{fmtUSD(pt.bear)}</span>
                  <span style={{ color: '#f59e0b' }}>{fmtUSD(pt.base)}</span>
                  <span style={{ color: '#10b981' }}>{fmtUSD(pt.bull)}</span>
                  <span className={styles.ltMult} style={{ color: mult >= 10 ? '#f7931a' : mult >= 3 ? '#10b981' : '#94a3b8' }}>
                    {i === 0 ? '—' : `×${mult.toFixed(1)}`}
                  </span>
                </div>
              );
            })}
          </div>

          <div className={styles.projDisclaimer}>
            <AlertTriangle size={13} />
            <span>
              Proyecciones basadas en tasas CAGR históricas de Bitcoin y modelos de adopción. Los halvings (reducción a la mitad de la recompensa minera) históricamente han precedido mercados alcistas. No constituyen asesoría financiera. El pasado no garantiza el futuro.
            </span>
          </div>
        </motion.div>
      )}

    </div>
  );
}
