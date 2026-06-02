'use client';
import { useState } from 'react';
import type { Asset, MarketState, DeviationLevel } from '../../types/game';
import type { LevelConfig } from '../../data/levels';
import { formatPrice, formatValue } from '../../engine/marketEngine';
import OrderBook from './OrderBook';

type Tab = 'spot' | 'leverage' | 'options';

interface Props {
  assets: Asset[];
  selectedAsset: Asset | null;
  onSelectAsset: (asset: Asset) => void;
  market: MarketState;
  level: LevelConfig;
  deviationLevel: DeviationLevel;
  portfolioCash: number;
  onTrade: (asset: Asset, side: 'buy' | 'sell', amount: number, leverage: number) => void;
  onBuyOption: (asset: Asset, type: 'call' | 'put', strike: number, qty: number) => void;
}

const DEVIATION_LABEL: Record<DeviationLevel, { text: string; color: string }> = {
  calm:     { text: '● CALM',     color: '#00ff88' },
  mild:     { text: '● MILD',     color: '#00dd66' },
  elevated: { text: '● ELEVATED', color: '#f5a623' },
  spiking:  { text: '● SPIKING',  color: '#ff3b5c' },
  critical: { text: '● CRITICAL', color: '#ff3b5c' },
};

export default function OrderPanel({ assets, selectedAsset, onSelectAsset, market, level, deviationLevel, portfolioCash, onTrade, onBuyOption }: Props) {
  const [tab, setTab] = useState<Tab>('spot');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [amount, setAmount] = useState('');
  const [leverage, setLeverage] = useState(1);
  const [optType, setOptType] = useState<'call' | 'put'>('call');
  const [stopLoss, setStopLoss] = useState('');
  const [assetId, setAssetId] = useState(selectedAsset?.symbol ?? assets[0]?.symbol ?? 'ETH');

  const asset = assets.find(a => a.symbol === assetId) ?? selectedAsset ?? assets[0];
  const isEmotional = ['elevated', 'spiking', 'critical'].includes(deviationLevel);
  const isCritical = deviationLevel === 'critical';

  const strikes = asset
    ? [
        Math.round(asset.price * 0.95 / 100) * 100,
        Math.round(asset.price / 100) * 100,
        Math.round(asset.price * 1.05 / 100) * 100,
      ]
    : [0, 0, 0];

  const [selectedStrike, setSelectedStrike] = useState(0);
  const strike = strikes[selectedStrike];

  const premium = asset ? asset.price * 0.015 * (isEmotional ? 1.2 : 1.0) : 0;
  const liqPrice = asset && leverage > 1
    ? side === 'buy'
      ? asset.price * (1 - 0.9 / leverage)
      : asset.price * (1 + 0.9 / leverage)
    : null;

  function handleTrade() {
    if (!asset) return;
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return;
    if (tab === 'options') {
      onBuyOption(asset, optType, strike, 1);
    } else {
      onTrade(asset, side, amt, tab === 'leverage' ? leverage : 1);
    }
    setAmount('');
  }

  const devInfo = DEVIATION_LABEL[deviationLevel];

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0 }}>
        {(['spot', ...(level.maxLeverage > 1 ? ['leverage'] : []), ...(level.hasOptions ? ['options'] : [])] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1, background: tab === t ? '#0f0f0f' : 'transparent',
              border: '1px solid #1a1a1a', color: tab === t ? '#e8e8e8' : '#444',
              fontSize: 8, padding: '4px 0', cursor: 'pointer',
              letterSpacing: 1, fontFamily: 'var(--font-mono)',
              textTransform: 'uppercase',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Asset selector */}
      <div>
        <div style={{ fontSize: 7, color: '#666', marginBottom: 3, letterSpacing: 1 }}>ASSET</div>
        <select
          value={assetId}
          onChange={e => { setAssetId(e.target.value); onSelectAsset(assets.find(a => a.symbol === e.target.value)!); }}
          style={{
            width: '100%', background: '#0a0a0a', border: '1px solid #1a1a1a',
            color: '#e8e8e8', fontSize: 9, padding: '4px 6px', borderRadius: 2,
            fontFamily: 'var(--font-mono)', cursor: 'pointer',
          }}
        >
          {assets.map(a => (
            <option key={a.symbol} value={a.symbol}>
              {a.symbol} — {formatPrice(a.price, a.symbol)}
            </option>
          ))}
        </select>
      </div>

      {tab !== 'options' && (
        <>
          {/* Side */}
          <div>
            <div style={{ fontSize: 7, color: '#666', marginBottom: 3, letterSpacing: 1 }}>SIDE</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {(['buy', 'sell'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setSide(s)}
                  style={{
                    flex: 1, padding: '5px 0', fontSize: 9, cursor: 'pointer',
                    border: `1px solid ${side === s ? (s === 'buy' ? '#00ff88' : '#ff3b5c') : '#1a1a1a'}`,
                    background: side === s ? (s === 'buy' ? 'rgba(0,255,136,0.1)' : 'rgba(255,59,92,0.1)') : 'transparent',
                    color: side === s ? (s === 'buy' ? '#00ff88' : '#ff3b5c') : '#444',
                    borderRadius: 2, fontFamily: 'var(--font-mono)', textTransform: 'uppercase',
                    letterSpacing: 1,
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div>
            <div style={{ fontSize: 7, color: '#666', marginBottom: 3, letterSpacing: 1 }}>AMOUNT (USD)</div>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
              style={{
                width: '100%', background: '#0a0a0a', border: '1px solid #1a1a1a',
                color: '#e8e8e8', fontSize: 11, padding: '5px 8px', borderRadius: 2,
                fontFamily: 'var(--font-mono)', outline: 'none', boxSizing: 'border-box',
              }}
            />
            <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
              {[0.25, 0.5, 1].map((pct, i) => (
                <button
                  key={i}
                  onClick={() => setAmount((portfolioCash * pct).toFixed(2))}
                  style={{
                    flex: 1, background: 'transparent', border: '1px solid #1a1a1a',
                    color: '#444', fontSize: 8, padding: '3px 0', cursor: 'pointer',
                    borderRadius: 2, fontFamily: 'var(--font-mono)',
                  }}
                >
                  {i === 0 ? '25%' : i === 1 ? '50%' : 'MAX'}
                </button>
              ))}
            </div>
          </div>

          {/* Leverage */}
          {tab === 'leverage' && (
            <div>
              <div style={{ fontSize: 7, color: '#666', marginBottom: 3, letterSpacing: 1 }}>LEVERAGE</div>
              <div style={{ display: 'flex', gap: 4 }}>
                {[1, 2, 5].filter(l => l <= level.maxLeverage).map(l => (
                  <button
                    key={l}
                    onClick={() => setLeverage(l)}
                    style={{
                      flex: 1, background: leverage === l ? '#0f0f0f' : 'transparent',
                      border: `1px solid ${leverage === l ? '#f5a623' : '#1a1a1a'}`,
                      color: leverage === l ? '#f5a623' : '#444',
                      fontSize: 9, padding: '4px 0', cursor: 'pointer',
                      borderRadius: 2, fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {l}x
                  </button>
                ))}
              </div>
              {liqPrice && asset && (
                <div style={{ fontSize: 8, color: '#ff3b5c', marginTop: 4 }}>
                  Liq price: {formatPrice(liqPrice, asset.symbol)}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Options tab */}
      {tab === 'options' && asset && (
        <>
          <div>
            <div style={{ fontSize: 7, color: '#666', marginBottom: 3, letterSpacing: 1 }}>TYPE</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {(['call', 'put'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setOptType(t)}
                  style={{
                    flex: 1, padding: '5px 0', fontSize: 9, cursor: 'pointer',
                    border: `1px solid ${optType === t ? '#4da6ff' : '#1a1a1a'}`,
                    background: optType === t ? 'rgba(77,166,255,0.08)' : 'transparent',
                    color: optType === t ? '#4da6ff' : '#444',
                    borderRadius: 2, fontFamily: 'var(--font-mono)', textTransform: 'uppercase',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 7, color: '#666', marginBottom: 3, letterSpacing: 1 }}>STRIKE</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {strikes.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedStrike(i)}
                  style={{
                    flex: 1, background: selectedStrike === i ? '#0f0f0f' : 'transparent',
                    border: `1px solid ${selectedStrike === i ? '#4da6ff' : '#1a1a1a'}`,
                    color: selectedStrike === i ? '#4da6ff' : '#444',
                    fontSize: 8, padding: '4px 2px', cursor: 'pointer',
                    borderRadius: 2, fontFamily: 'var(--font-mono)',
                  }}
                >
                  ${s.toLocaleString()}
                </button>
              ))}
            </div>
            <div style={{ fontSize: 8, color: '#444', marginTop: 4 }}>
              Premium: {formatValue(premium)}
              {isEmotional && <span style={{ color: '#f5a623' }}> (elevated: +20% ⚠)</span>}
              <span style={{ color: '#333' }}> · exp: 60s</span>
            </div>
          </div>
        </>
      )}

      {/* Stop loss */}
      {tab !== 'options' && (
        <div>
          <div style={{ fontSize: 7, color: '#666', marginBottom: 3, letterSpacing: 1 }}>STOP LOSS (optional)</div>
          <input
            type="number"
            value={stopLoss}
            onChange={e => setStopLoss(e.target.value)}
            placeholder="Price..."
            style={{
              width: '100%', background: '#0a0a0a', border: '1px solid #1a1a1a',
              color: '#e8e8e8', fontSize: 10, padding: '4px 8px', borderRadius: 2,
              fontFamily: 'var(--font-mono)', outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>
      )}

      {/* Execute */}
      <button
        onClick={handleTrade}
        style={{
          width: '100%', padding: '10px 0', fontSize: 11, fontWeight: 700,
          cursor: 'pointer', borderRadius: 2, letterSpacing: 2,
          fontFamily: 'var(--font-mono)', border: 'none',
          background: isCritical
            ? '#ff3b5c'
            : isEmotional
            ? '#f5a623'
            : '#00ff88',
          color: '#000',
          animation: isCritical ? 'tilt-pulse 0.5s ease-in-out infinite' : 'none',
        }}
      >
        {isCritical ? '⚠ CRITICAL STATE — proceed?' : isEmotional ? '⚡ EMOTIONAL EXECUTE' : 'EXECUTE TRADE'}
      </button>

      {/* HR status */}
      <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: 6, fontSize: 9 }}>
        <div style={{ color: devInfo.color }}>{devInfo.text}</div>
        {isEmotional && (
          <div style={{ color: '#f5a623', fontSize: 8, marginTop: 3 }}>
            ⚠ Emotional execution active — slippage increased
          </div>
        )}
      </div>

      {/* Order book */}
      {level.hasOrderBook && asset && (
        <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: 8 }}>
          <OrderBook asset={asset} walls={market.activeWalls} />
        </div>
      )}
    </div>
  );
}
