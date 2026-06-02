'use client';
import type { BridgeTx } from '../../types/game';

interface Props {
  bridges: BridgeTx[];
}

export default function BridgeQueue({ bridges }: Props) {
  const active = bridges.filter(b => b.status === 'pending' || b.status === 'hung');
  if (active.length === 0) return null;

  return (
    <div style={{ borderTop: '1px solid #1a1a1a', marginTop: 8, paddingTop: 8 }}>
      <div style={{ fontSize: 8, color: '#666', letterSpacing: 1, marginBottom: 4 }}>BRIDGE QUEUE</div>
      {active.map(b => {
        const remaining = Math.max(0, Math.round((b.completesAt - Date.now()) / 1000));
        const isHung = b.status === 'hung' || remaining <= 0;
        return (
          <div key={b.id} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '3px 0', fontSize: 9,
          }}>
            <span style={{ color: '#666' }}>
              {b.amount.toFixed(4)} {b.asset}
              <span style={{ color: '#333' }}> {b.fromChain}→{b.toChain}</span>
            </span>
            <span style={{ color: isHung ? '#ff3b5c' : '#f5a623' }}>
              {isHung ? 'HUNG' : `${remaining}s`}
            </span>
          </div>
        );
      })}
    </div>
  );
}
