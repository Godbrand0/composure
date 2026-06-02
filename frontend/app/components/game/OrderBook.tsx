'use client';
import type { OrderWall, Asset } from '../../types/game';
import { formatPrice } from '../../engine/marketEngine';

interface Props {
  asset: Asset | null;
  walls: OrderWall[];
}

export default function OrderBook({ asset, walls }: Props) {
  if (!asset) return null;

  const asks = [
    { price: asset.price * 1.02, size: 1_200_000, fake: false },
    { price: asset.price * 1.035, size: 800_000, fake: false },
    { price: asset.price * 1.05, size: 2_400_000, fake: false },
    ...walls.filter(w => w.side === 'ask').map(w => ({ price: w.price, size: w.size, fake: w.isFake })),
  ].sort((a, b) => a.price - b.price).slice(0, 5);

  const bids = [
    { price: asset.price * 0.99, size: 900_000, fake: false },
    { price: asset.price * 0.975, size: 1_800_000, fake: false },
    { price: asset.price * 0.96, size: 600_000, fake: false },
    ...walls.filter(w => w.side === 'bid').map(w => ({ price: w.price, size: w.size, fake: w.isFake })),
  ].sort((a, b) => b.price - a.price).slice(0, 5);

  const maxSize = Math.max(...[...asks, ...bids].map(o => o.size));

  return (
    <div style={{ fontSize: 9 }}>
      <div style={{ color: '#666', letterSpacing: 1, marginBottom: 4, fontSize: 8 }}>ORDER BOOK</div>
      {asks.slice().reverse().map((o, i) => (
        <div key={`ask-${i}`} style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', padding: '1px 0' }}>
          <div style={{
            position: 'absolute', right: 0, top: 0, bottom: 0,
            width: `${(o.size / maxSize) * 100}%`,
            background: 'rgba(255,59,92,0.08)',
          }} />
          <span style={{ color: '#ff3b5c', position: 'relative' }}>
            {formatPrice(o.price, asset.symbol)}
            {o.fake && <span style={{ color: '#333', marginLeft: 3 }}>⚑</span>}
          </span>
          <span style={{ color: '#444', position: 'relative' }}>
            {(o.size / 1_000_000).toFixed(1)}M
          </span>
        </div>
      ))}
      <div style={{ borderTop: '1px solid #1a1a1a', margin: '4px 0', padding: '2px 0', textAlign: 'center', color: '#e8e8e8', fontSize: 10, fontWeight: 700 }}>
        {formatPrice(asset.price, asset.symbol)}
      </div>
      {bids.map((o, i) => (
        <div key={`bid-${i}`} style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', padding: '1px 0' }}>
          <div style={{
            position: 'absolute', right: 0, top: 0, bottom: 0,
            width: `${(o.size / maxSize) * 100}%`,
            background: 'rgba(0,255,136,0.06)',
          }} />
          <span style={{ color: '#00ff88', position: 'relative' }}>
            {formatPrice(o.price, asset.symbol)}
            {o.fake && <span style={{ color: '#333', marginLeft: 3 }}>⚑</span>}
          </span>
          <span style={{ color: '#444', position: 'relative' }}>
            {(o.size / 1_000_000).toFixed(1)}M
          </span>
        </div>
      ))}
    </div>
  );
}
