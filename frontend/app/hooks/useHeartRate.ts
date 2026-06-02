'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import type { HeartRateData, DeviationLevel } from '../types/game';

const CALIBRATION_READINGS = 30;

function getDeviationLevel(deviation: number): DeviationLevel {
  if (deviation < 8)  return 'calm';
  if (deviation < 16) return 'mild';
  if (deviation < 24) return 'elevated';
  if (deviation < 35) return 'spiking';
  return 'critical';
}

export function useHeartRate(active: boolean) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sessionRef = useRef<unknown>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const calibrationReadings = useRef<number[]>([]);

  const [bpm, setBpm] = useState(72);
  const [confidence, setConfidence] = useState(0);
  const [isCalibrating, setIsCalibrating] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [baseline, setBaseline] = useState<number | null>(null);
  const [readingCount, setReadingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const stopSession = useCallback(async () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (sessionRef.current) {
      try {
        await (sessionRef.current as { dispose: () => Promise<void> }).dispose();
      } catch { /* ignore */ }
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!active) {
      stopSession();
      return;
    }

    let cancelled = false;

    async function startSession() {
      try {
        if (!videoRef.current) {
          const video = document.createElement('video');
          video.autoplay = true;
          video.playsInline = true;
          video.muted = true;
          video.style.position = 'absolute';
          video.style.top = '-9999px';
          video.style.left = '-9999px';
          document.body.appendChild(video);
          videoRef.current = video;
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, facingMode: 'user' },
        });
        if (cancelled) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        const { createManagedRppgSession } = await import('@elata-biosciences/rppg-web');

        const managed = await createManagedRppgSession({
          video: videoRef.current,
          faceMesh: 'off',
          wasmJsUrl: '/pkg/rppg_wasm.js',
          wasmBinaryUrl: '/pkg/rppg_wasm_bg.wasm',
          onDiagnostics: (diag) => {
            if (cancelled) return;
            const m = managed.getMetrics();
            if (m.bpm != null && m.confidence > 0.3) {
              const currentBpm = Math.round(m.bpm);
              setBpm(currentBpm);
              setConfidence(m.confidence);

              if (calibrationReadings.current.length < CALIBRATION_READINGS) {
                calibrationReadings.current.push(currentBpm);
                setReadingCount(calibrationReadings.current.length);

                if (calibrationReadings.current.length >= CALIBRATION_READINGS) {
                  const avg = Math.round(
                    calibrationReadings.current.reduce((s, v) => s + v, 0) / calibrationReadings.current.length
                  );
                  setBaseline(avg);
                  setIsCalibrating(false);
                  setIsReady(true);
                }
              }
            }
          },
        });

        if (cancelled) {
          await managed.dispose();
          return;
        }

        sessionRef.current = managed;
      } catch (err) {
        if (!cancelled) {
          console.warn('rPPG session failed, using simulated HR:', err);
          setError('Camera unavailable — using simulated heart rate.');
          startSimulated();
        }
      }
    }

    function startSimulated() {
      let simBpm = 72 + Math.random() * 8;
      let readings = 0;
      pollRef.current = setInterval(() => {
        if (cancelled) return;
        simBpm += (Math.random() - 0.48) * 3;
        simBpm = Math.max(55, Math.min(simBpm, 110));
        const rounded = Math.round(simBpm);
        setBpm(rounded);
        setConfidence(0.85);

        if (readings < CALIBRATION_READINGS) {
          calibrationReadings.current.push(rounded);
          readings++;
          setReadingCount(readings);

          if (readings >= CALIBRATION_READINGS) {
            const avg = Math.round(
              calibrationReadings.current.reduce((s, v) => s + v, 0) / calibrationReadings.current.length
            );
            setBaseline(avg);
            setIsCalibrating(false);
            setIsReady(true);
          }
        }
      }, 1000);
    }

    startSession();

    return () => {
      cancelled = true;
      stopSession();
    };
  }, [active, stopSession]);

  const deviation = baseline !== null ? bpm - baseline : 0;

  return {
    bpm,
    confidence,
    isCalibrating,
    isReady,
    baseline,
    deviation,
    deviationLevel: getDeviationLevel(deviation),
    readingCount,
    totalReadings: CALIBRATION_READINGS,
    videoRef,
    streamRef,
    error,
  } satisfies HeartRateData & {
    readingCount: number;
    totalReadings: number;
    videoRef: React.RefObject<HTMLVideoElement | null>;
    streamRef: React.RefObject<MediaStream | null>;
    error: string | null;
  };
}
