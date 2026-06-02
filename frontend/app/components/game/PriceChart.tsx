'use client';
import { useMemo } from 'react';
import type { Asset } from '../../types/game';

interface Props {
  asset: Asset | null;
  hrHistory: number[];
  isFrozen: boolean;
}

const CANDLE_COUNT = 60;
const W = 580;
const H = 200;
const PADDING = { top: 10, bottom: 20, left: 10, right: 50 };
const CHART_W = W - PADDING.left - PADDING.right;
const CHART_H = H - PADDING.top - PADDING.bottom;

export default function PriceChart({ asset, hrHistory, isFrozen }: Props) {
  const { candles, hrLine, priceMin, priceMax, hrMin, hrMax } = useMemo(() => {
    if (!asset || asset.priceHistory.length === 0) {
      return { candles: [], hrLine: [], priceMin: 0, priceMax: 1, hrMin: 0, hrMax: 100 };
    }

    const len = Math.min(CANDLE_COUNT, asset.priceHistory.length);
    const opens  = asset.openHistory.slice(-len);
    const highs  = asset.highHistory.slice(-len);
    const lows   = asset.lowHistory.slice(-len);
    const closes = asset.priceHistory.slice(-len);

    const allPrices = [...highs, ...lows];
    const priceMin = Math.min(...allPrices) * 0.998;
    const priceMax = Math.max(...allPrices) * 1.002;

    const candleW = CHART_W / len;

    const candles = closes.map((close, i) => {
      const open  = opens[i] ?? close;
      const high  = highs[i] ?? Math.max(open, close);
      const low   = lows[i]  ?? Math.min(open, close);
      const bullish = close >= open;

      const px = (v: number) => PADDING.left + CHART_W - (len - i) * candleW + candleW / 2;
      const py = (v: number) => PADDING.top + CHART_H - ((v - priceMin) / (priceMax - priceMin)) * CHART_H;

      const x = px(i);
      const bodyTop    = py(Math.max(open, close));
      const bodyBottom = py(Math.min(open, close));
      const wickTop    = py(high);
      const wickBottom = py(low);

      return { x, bodyTop, bodyBottom, wickTop, wickBottom, bullish, candleW: candleW * 0.6 };
    });

    const hrSlice = hrHistory.slice(-len);
    const hrMin = Math.max(0, Math.min(...hrSlice) - 5);
    const hrMax = Math.max(100, Math.max(...hrSlice) + 5);

    const hrLine = hrSlice.map((hr, i) => {
      const x = PADDING.left + CHART_W - (hrSlice.length - i - 1) * candleW - candleW / 2;
      const y = PADDING.top + CHART_H - ((hr - hrMin) / (hrMax - hrMin)) * CHART_H;
      return { x, y };
    });

    return { candles, hrLine, priceMin, priceMax, hrMin, hrMax };
  }, [asset, hrHistory]);

  if (!asset) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#333' }}>
      <span style={{ fontSize: 12 }}>Select an asset</span>
    </div>
  );

  const hrPathD = hrLine.length > 1
    ? hrLine.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
    : '';

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {isFrozen && (
        <div style={{
          position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(2px)', zIndex: 10, display: 'flex',
          alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8,
        }}>
          <div style={{ fontSize: 14, color: '#ff3b5c', fontWeight: 700 }}>FEED UNAVAILABLE</div>
          <div style={{ fontSize: 10, color: '#666' }}>Positions still open — P&L accruing</div>
        </div>
      )}
      <div style={{ fontSize: 9, color: '#666', padding: '4px 8px', display: 'flex', gap: 16 }}>
        <span style={{ color: '#e8e8e8' }}>{asset.symbol}/USD</span>
        <span style={{ color: '#00ff88' }}>OHLC · 2s candles</span>
        <span style={{ color: '#f5a623' }}>HR overlay</span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ display: 'block' }}
        preserveAspectRatio="none"
      >
        {/* Grid lines */}
        {[0.25, 0.5, 0.75].map(t => (
          <line
            key={t}
            x1={PADDING.left} x2={W - PADDING.right}
            y1={PADDING.top + CHART_H * (1 - t)} y2={PADDING.top + CHART_H * (1 - t)}
            stroke="#1a1a1a" strokeWidth="0.5"
          />
        ))}

        {/* Candles */}
        {candles.map((c, i) => (
          <g key={i}>
            <line
              x1={c.x} x2={c.x}
              y1={c.wickTop} y2={c.wickBottom}
              stroke={c.bullish ? '#00ff88' : '#ff3b5c'}
              strokeWidth={0.8}
            />
            <rect
              x={c.x - c.candleW / 2}
              y={c.bodyTop}
              width={c.candleW}
              height={Math.max(c.bodyBottom - c.bodyTop, 1)}
              fill={c.bullish ? '#00ff88' : '#ff3b5c'}
              opacity={0.85}
            />
          </g>
        ))}

        {/* HR overlay */}
        {hrPathD && (
          <path
            d={hrPathD}
            stroke="#f5a623"
            strokeWidth={1.2}
            fill="none"
            opacity={0.7}
          />
        )}

        {/* Y-axis labels */}
        {[0, 0.5, 1].map(t => {
          const val = priceMin + (priceMax - priceMin) * t;
          const y = PADDING.top + CHART_H * (1 - t);
          return (
            <text key={t} x={W - PADDING.right + 4} y={y + 3} fontSize={7} fill="#444">
              {val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val.toFixed(2)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
