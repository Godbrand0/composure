'use client';
import type { FeedEntry } from '../../types/game';

interface Props {
  entries: FeedEntry[];
}

const TYPE_COLORS: Record<FeedEntry['type'], string> = {
  system:      '#444',
  emotional:   '#f5a623',
  fake_reveal: '#4da6ff',
  critical:    '#ff3b5c',
  bridge:      '#666',
};

export default function EventFeed({ entries }: Props) {
  const text = entries
    .slice(0, 40)
    .map(e => e.text)
    .join('   ·   ');

  if (entries.length === 0) {
    return (
      <div style={{
        height: 28, background: '#050505', borderTop: '1px solid #1a1a1a',
        display: 'flex', alignItems: 'center', padding: '0 12px',
      }}>
        <span style={{ fontSize: 9, color: '#333', letterSpacing: 1 }}>
          MARKET EVENTS — awaiting data...
        </span>
      </div>
    );
  }

  return (
    <div style={{
      height: 28, background: '#050505', borderTop: '1px solid #1a1a1a',
      overflow: 'hidden', display: 'flex', alignItems: 'center',
      position: 'relative',
    }}>
      <div style={{
        display: 'flex', gap: 0, whiteSpace: 'nowrap',
        animation: `ticker-scroll ${Math.max(entries.length * 4, 20)}s linear infinite`,
      }}>
        {[...entries, ...entries].map((e, i) => (
          <span
            key={`${e.id}-${i}`}
            style={{
              fontSize: 9, color: TYPE_COLORS[e.type], padding: '0 24px',
              letterSpacing: 0.5,
            }}
          >
            {e.text}
            <span style={{ color: '#222', margin: '0 8px' }}>·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
