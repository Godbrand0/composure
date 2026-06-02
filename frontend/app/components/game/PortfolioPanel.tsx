'use client';
import type { Portfolio, MarketState, Asset } from '../../types/game';
import { formatPrice, formatValue } from '../../engine/marketEngine';
import { computePortfolioValue } from '../../engine/tradeExecutor';
import BridgeQueue from './BridgeQueue';

interface Props {
  portfolio: Portfolio;
  market: MarketState;
  selectedAsset: Asset | null;
  onSelectAsset: (asset: Asset) => void;
  onClosePosition: (id: string) => void;
  canClosePanic: (posId: string) => boolean;
}

export default function PortfolioPanel({ portfolio, market, selectedAsset, onSelectAsset, onClosePosition, canClosePanic }: Props) {
  const totalValue = computePortfolioValue(portfolio, market);
  const pnl = totalValue - portfolio.startValue;
  const pnlPct = (pnl / portfolio.startValue) * 100;

  return (
    <div style={{
      height: '100%', overflow: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 6,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontSize: 9, color: '#666', letterSpacing: 2 }}>PORTFOLIO</span>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e8e8e8' }}>{formatValue(totalValue)}</div>
          <div style={{ fontSize: 9, color: pnl >= 0 ? '#00ff88' : '#ff3b5c' }}>
            {pnl >= 0 ? '+' : ''}{formatValue(pnl)} ({pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(2)}%)
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: 6 }}>
        {/* Column headers */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 4, fontSize: 7, color: '#333', letterSpacing: 1, marginBottom: 4 }}>
          <span>ASSET</span>
          <span style={{ textAlign: 'right' }}>VALUE</span>
          <span style={{ textAlign: 'right' }}>P&L</span>
        </div>

        {/* Cash */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 4, padding: '2px 0', fontSize: 9 }}>
          <span style={{ color: '#666' }}>USDT (cash)</span>
          <span style={{ textAlign: 'right', color: '#e8e8e8' }}>{formatValue(portfolio.cash)}</span>
          <span style={{ textAlign: 'right', color: '#666' }}>$0.00</span>
        </div>

        {/* Holdings */}
        {market.assets.map(asset => {
          const qty = portfolio.holdings[asset.symbol] ?? 0;
          if (qty < 0.000001) return null;
          const value = qty * asset.price;
          const startVal = qty * asset.startPrice;
          const assetPnl = value - startVal;
          const isSelected = selectedAsset?.symbol === asset.symbol;

          return (
            <div
              key={asset.symbol}
              onClick={() => onSelectAsset(asset)}
              style={{
                display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 4,
                padding: '3px 4px', fontSize: 9, cursor: 'pointer',
                background: isSelected ? '#0f0f0f' : 'transparent',
                border: isSelected ? '1px solid #1a1a1a' : '1px solid transparent',
                borderRadius: 2, transition: 'background 0.1s',
              }}
            >
              <div>
                <span style={{ color: '#e8e8e8', fontWeight: 600 }}>{asset.symbol}</span>
                <span style={{ color: '#333', fontSize: 8, marginLeft: 4 }}>{asset.chain}</span>
                <div style={{ color: '#444', fontSize: 7 }}>
                  {qty < 0.001 ? qty.toFixed(8) : qty < 1 ? qty.toFixed(4) : qty.toFixed(2)} @ {formatPrice(asset.price, asset.symbol)}
                </div>
              </div>
              <span style={{ textAlign: 'right', color: '#e8e8e8' }}>{formatValue(value)}</span>
              <span style={{ textAlign: 'right', color: assetPnl >= 0 ? '#00ff88' : '#ff3b5c' }}>
                {assetPnl >= 0 ? '+' : ''}{formatValue(assetPnl)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Leveraged positions */}
      {portfolio.leveragedPositions.length > 0 && (
        <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: 6 }}>
          <div style={{ fontSize: 7, color: '#333', letterSpacing: 1, marginBottom: 4 }}>LEVERAGE POSITIONS</div>
          {portfolio.leveragedPositions.map(pos => {
            const asset = market.assets.find(a => a.symbol === pos.asset);
            const pnl = asset
              ? pos.side === 'long'
                ? (asset.price - pos.entryPrice) / pos.entryPrice * pos.size
                : (pos.entryPrice - asset.price) / pos.entryPrice * pos.size
              : 0;
            const liqNear = asset && Math.abs(asset.price - pos.liquidationPrice) / asset.price < 0.1;
            const canClose = canClosePanic(pos.id);
            const panicHold = pos.panicHoldUntil && Date.now() < pos.panicHoldUntil;

            return (
              <div key={pos.id} style={{
                fontSize: 9, padding: '4px 0', borderBottom: '1px solid #111',
                display: 'flex', flexDirection: 'column', gap: 2,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#e8e8e8' }}>
                    {pos.isEmotionalEntry && <span style={{ color: '#f5a623', marginRight: 3 }}>⚡</span>}
                    {pos.asset} {pos.leverage}x {pos.side.toUpperCase()}
                  </span>
                  <span style={{ color: pnl >= 0 ? '#00ff88' : '#ff3b5c' }}>
                    {pnl >= 0 ? '+' : ''}{formatValue(pnl)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: '#444' }}>
                  <span>Size: {formatValue(pos.size)}</span>
                  <span style={{ color: liqNear ? '#ff3b5c' : '#444' }}>
                    Liq: {formatPrice(pos.liquidationPrice, pos.asset)}
                  </span>
                </div>
                {pos.fundingAccrued > 0 && (
                  <div style={{ fontSize: 8, color: '#ff3b5c' }}>
                    Funding: -{formatValue(pos.fundingAccrued)}
                  </div>
                )}
                <button
                  onClick={() => onClosePosition(pos.id)}
                  disabled={!!panicHold || !canClose}
                  style={{
                    background: 'none', border: '1px solid #333', color: panicHold ? '#333' : '#666',
                    fontSize: 8, padding: '2px 6px', cursor: panicHold ? 'not-allowed' : 'pointer',
                    borderRadius: 2, fontFamily: 'var(--font-mono)', marginTop: 2, alignSelf: 'flex-start',
                  }}
                >
                  {panicHold
                    ? `Forced hold: ${Math.ceil((pos.panicHoldUntil! - Date.now()) / 1000)}s`
                    : '[CLOSE]'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Options */}
      {portfolio.options.length > 0 && (
        <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: 6 }}>
          <div style={{ fontSize: 7, color: '#333', letterSpacing: 1, marginBottom: 4 }}>OPTIONS</div>
          {portfolio.options.map(opt => {
            const asset = market.assets.find(a => a.symbol === opt.asset);
            const intrinsic = asset
              ? opt.type === 'call'
                ? Math.max(asset.price - opt.strike, 0) * opt.quantity
                : Math.max(opt.strike - asset.price, 0) * opt.quantity
              : 0;
            const remaining = Math.max(0, Math.round((opt.expiresAt - Date.now()) / 1000));

            return (
              <div key={opt.id} style={{ fontSize: 9, padding: '3px 0', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#e8e8e8' }}>
                  {opt.isEmotionalEntry && <span style={{ color: '#f5a623', marginRight: 3 }}>⚡</span>}
                  {opt.asset} ${opt.strike.toLocaleString()} {opt.type.toUpperCase()}
                  <span style={{ color: '#444', marginLeft: 4 }}>exp: {remaining}s</span>
                </span>
                <span style={{ color: intrinsic > 0 ? '#00ff88' : '#666' }}>
                  {intrinsic > 0 ? '+' : ''}{formatValue(intrinsic - opt.premium)}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <BridgeQueue bridges={portfolio.bridgeQueue} />
    </div>
  );
}
