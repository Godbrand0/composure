'use client';
import { useEffect, useRef } from 'react';

interface Props {
  streamRef: React.RefObject<MediaStream | null>;
  isCalibrating: boolean;
}

export default function CameraFeed({ streamRef, isCalibrating }: Props) {
  const videoEl = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!videoEl.current || !streamRef.current) return;
    videoEl.current.srcObject = streamRef.current;
    videoEl.current.play().catch(() => {});
  }, [streamRef, streamRef.current]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ position: 'relative', width: 120, height: 90, flexShrink: 0 }}>
      <video
        ref={videoEl}
        muted
        playsInline
        style={{ width: 120, height: 90, objectFit: 'cover', display: 'block', transform: 'scaleX(-1)', background: '#0a0a0a' }}
      />
      <div style={{
        position: 'absolute', inset: 0,
        border: '1px solid #1a1a1a',
        pointerEvents: 'none',
      }} />
      {isCalibrating && (
        <div style={{
          position: 'absolute', top: 4, left: 4,
          width: 6, height: 6, borderRadius: '50%',
          background: '#f5a623',
          animation: 'tilt-pulse 1s ease-in-out infinite',
        }} />
      )}
      <div style={{
        position: 'absolute', bottom: 2, left: 0, right: 0,
        textAlign: 'center', fontSize: 7, color: '#444', letterSpacing: 2,
      }}>
        BIOMETRIC FEED
      </div>
    </div>
  );
}
