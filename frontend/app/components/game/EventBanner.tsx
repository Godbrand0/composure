'use client';
import type { ActiveBanner } from '../../types/game';

interface Props {
  banners: ActiveBanner[];
  onDismiss: (id: string) => void;
}

const URGENCY_STYLES = {
  CRITICAL: { border: '#ff3b5c', bg: 'rgba(255,59,92,0.07)', color: '#ff3b5c' },
  HIGH:     { border: '#f5a623', bg: 'rgba(245,166,35,0.05)', color: '#f5a623' },
  MEDIUM:   { border: '#444',    bg: 'rgba(255,255,255,0.02)', color: '#e8e8e8' },
  LOW:      { border: '#222',    bg: 'rgba(0,0,0,0.5)',        color: '#666' },
};

export default function EventBanner({ banners, onDismiss }: Props) {
  return (
    <div style={{
      position: 'fixed', top: 60, right: 16, zIndex: 7000,
      display: 'flex', flexDirection: 'column', gap: 8,
      maxWidth: 340,
    }}>
      {banners.slice(0, 4).map(banner => {
        const s = URGENCY_STYLES[banner.urgency];
        return (
          <div
            key={banner.id}
            style={{
              background: s.bg,
              border: `1px solid ${s.border}`,
              borderRadius: 4,
              padding: '10px 12px',
              animation: 'banner-in 0.3s ease',
              boxShadow: banner.urgency === 'CRITICAL' ? `0 0 12px ${s.border}44` : 'none',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: s.color, letterSpacing: 1 }}>
                {banner.urgency === 'CRITICAL' ? '■ ' : banner.urgency === 'HIGH' ? '▲ ' : ''}
                {banner.title}
              </span>
              <button
                onClick={() => onDismiss(banner.id)}
                style={{
                  background: 'none', border: '1px solid #333',
                  color: '#666', fontSize: 8, padding: '1px 4px',
                  cursor: 'pointer', borderRadius: 2, marginLeft: 8,
                  fontFamily: 'var(--font-mono)',
                }}
              >
                [DISMISS]
              </button>
            </div>
            <div style={{ fontSize: 10, color: '#aaa', lineHeight: 1.4 }}>{banner.body}</div>
          </div>
        );
      })}
    </div>
  );
}
