'use client';

interface Props {
  bpm: number;
  readingCount: number;
  totalReadings: number;
  baseline: number | null;
  streamRef: React.RefObject<MediaStream | null>;
  onReady: () => void;
  isReady: boolean;
  error: string | null;
}

export default function Calibration({ bpm, readingCount, totalReadings, baseline, streamRef, onReady, isReady, error }: Props) {
  const progress = Math.min(readingCount / totalReadings, 1);
  const pct = Math.round(progress * 100);

  return (
    <div style={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', background: '#000', gap: 32,
    }}>
      <div style={{ textAlign: 'center', maxWidth: 480, padding: '0 32px', width: '100%' }}>
        <h1 className="display-font" style={{ fontSize: 32, fontWeight: 800, color: '#e8e8e8', margin: '0 0 4px' }}>
          COMPOSURE
        </h1>
        <div style={{ borderTop: '1px solid #1a1a1a', margin: '20px 0' }} />

        <div style={{ fontSize: 10, color: '#666', letterSpacing: 3, marginBottom: 24, textTransform: 'uppercase' }}>
          Biometric Calibration
        </div>

        {/* Camera feed */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
          <CalibrationCamera streamRef={streamRef} />
        </div>

        <p style={{ fontSize: 11, color: '#666', marginBottom: 24, lineHeight: 1.8 }}>
          Sit still. Breathe normally. Look at the camera.
        </p>

        {/* Progress bar */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#444', marginBottom: 6 }}>
            <span>Calibrating...</span>
            <span>{pct}%</span>
          </div>
          <div style={{ background: '#111', border: '1px solid #1a1a1a', height: 6, borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${pct}%`,
              background: '#f5a623',
              transition: 'width 0.5s ease',
            }} />
          </div>
          <div style={{ fontSize: 9, color: '#444', marginTop: 6, textAlign: 'left' }}>
            Readings collected: {readingCount} of {totalReadings}
          </div>
        </div>

        {/* Current HR */}
        <div style={{ fontSize: 36, fontWeight: 700, color: '#e8e8e8', margin: '12px 0', fontFamily: 'var(--font-mono)' }}>
          {bpm > 0 ? bpm : '--'} <span style={{ fontSize: 12, color: '#666' }}>bpm</span>
        </div>

        {error && (
          <div style={{ fontSize: 9, color: '#f5a623', marginBottom: 12 }}>{error}</div>
        )}

        {baseline && (
          <div style={{ borderTop: '1px solid #1a1a1a', borderBottom: '1px solid #1a1a1a', padding: '12px 0', margin: '16px 0', fontSize: 9, color: '#444' }}>
            <div style={{ color: '#e8e8e8', marginBottom: 4 }}>Baseline established at: {baseline} bpm</div>
            <div>Market volatility will scale relative to this.</div>
            <div style={{ color: '#333', marginTop: 4, fontStyle: 'italic' }}>
              Tip: The calmer you are now, the tighter the baseline.
            </div>
          </div>
        )}

        <button
          onClick={onReady}
          disabled={!isReady}
          style={{
            width: '100%', padding: '12px 0', fontSize: 11, fontWeight: 700,
            background: isReady ? '#00ff88' : '#111',
            color: isReady ? '#000' : '#333',
            border: isReady ? 'none' : '1px solid #1a1a1a',
            cursor: isReady ? 'pointer' : 'not-allowed',
            borderRadius: 2, letterSpacing: 2, fontFamily: 'var(--font-mono)',
            transition: 'all 0.5s ease',
          }}
        >
          {isReady ? 'BEGIN — LEVEL 1' : 'CALIBRATING...'}
        </button>
      </div>
    </div>
  );
}

function CalibrationCamera({ streamRef }: { streamRef: React.RefObject<MediaStream | null> }) {
  const videoRef = (el: HTMLVideoElement | null) => {
    if (!el || !streamRef.current) return;
    el.srcObject = streamRef.current;
    el.play().catch(() => {});
  };

  return (
    <div style={{
      width: 240, height: 180, position: 'relative',
      border: '1px solid #1a1a1a', borderRadius: 2, overflow: 'hidden',
      background: '#050505',
    }}>
      <video
        ref={videoRef}
        muted playsInline
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
      />
      {/* Face tracking indicator */}
      <div style={{
        position: 'absolute', top: '25%', left: '25%',
        width: '50%', height: '50%',
        border: '1px solid rgba(0,255,136,0.3)',
        borderRadius: '50%',
        pointerEvents: 'none',
        animation: 'tilt-pulse 2s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', bottom: 4, left: 0, right: 0,
        textAlign: 'center', fontSize: 7, color: '#333', letterSpacing: 2,
      }}>
        BIOMETRIC FEED
      </div>
    </div>
  );
}
