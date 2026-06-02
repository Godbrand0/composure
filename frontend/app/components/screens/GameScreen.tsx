'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import type { Asset, DeviationLevel, LevelResult, GameEvent } from '../../types/game';
import type { LevelConfig } from '../../data/levels';
import { LEVELS } from '../../data/levels';
import { useMarket } from '../../hooks/useMarket';
import { usePortfolio } from '../../hooks/usePortfolio';
import { useGameTimer } from '../../hooks/useGameTimer';
import { useEvents } from '../../hooks/useEvents';
import { useComposure } from '../../hooks/useComposure';
import { computePortfolioValue } from '../../engine/tradeExecutor';
import { computeLevelScore } from '../../engine/composureTracker';
import HeartRateDisplay from '../game/HeartRateDisplay';
import ComposureMeter from '../game/ComposureMeter';
import PriceChart from '../game/PriceChart';
import PortfolioPanel from '../game/PortfolioPanel';
import OrderPanel from '../game/OrderPanel';
import EventFeed from '../game/EventFeed';
import EventBanner from '../game/EventBanner';
import CameraFeed from '../game/CameraFeed';
import GlowBorder from '../ui/GlowBorder';
import EmotionalFlash from '../ui/EmotionalFlash';
import Toast, { type ToastData } from '../ui/Toast';

interface Props {
  levelId: number;
  bpm: number;
  deviationLevel: DeviationLevel;
  baseline: number | null;
  deviation: number;
  streamRef: React.RefObject<MediaStream | null>;
  isCalibrating: boolean;
  onLevelComplete: (result: LevelResult) => void;
}

export default function GameScreen({ levelId, bpm, deviationLevel, baseline, deviation, streamRef, isCalibrating, onLevelComplete }: Props) {
  const level = LEVELS.find(l => l.id === levelId)!;
  const composure = useComposure();
  const { market, applyEvent, unfreezeMarket } = useMarket(level, deviationLevel, true);
  const { portfolio, portfolioValue, tradeHistory, trade, closePosition, purchaseOption } = usePortfolio(level, market, deviationLevel);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [emotionalFlash, setEmotionalFlash] = useState(0);
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [hrHistory, setHrHistory] = useState<number[]>(() => Array(60).fill(bpm));
  const startValueRef = useRef(10000);
  const peakDeviationRef = useRef(0);

  // Track HR history for chart overlay
  useEffect(() => {
    setHrHistory(prev => [...prev.slice(1), bpm]);
    if (Math.abs(deviation) > peakDeviationRef.current) {
      peakDeviationRef.current = Math.abs(deviation);
    }
  }, [bpm, deviation]);

  // Feed composure readings every 2s
  useEffect(() => {
    const interval = setInterval(() => {
      composure.addReading(deviation);
    }, 2000);
    return () => clearInterval(interval);
  }, [deviation, composure.addReading]);

  // Set default selected asset
  useEffect(() => {
    if (!selectedAsset && market?.assets.length) {
      setSelectedAsset(market.assets[0]);
    }
  }, [market, selectedAsset]);

  // Freeze/unfreeze timers
  const freezeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleGameEvent = useCallback((event: GameEvent, params: Record<string, unknown>) => {
    applyEvent(event as string, params);

    if (event === 'PRICE_FEED_FREEZE' || event === 'COMMS_BLACKOUT') {
      const dur = ((params.duration as number) ?? 60) * 1000;
      if (freezeTimerRef.current) clearTimeout(freezeTimerRef.current);
      freezeTimerRef.current = setTimeout(() => {
        unfreezeMarket();
      }, dur);
    }
  }, [applyEvent, unfreezeMarket]);

  const { elapsed, remaining } = useGameTimer(level.duration, true, () => {
    handleLevelEnd();
  });

  const { banners, feed, dismissBanner, addFeedEntry } = useEvents(level, elapsed, true, handleGameEvent);

  function handleLevelEnd() {
    if (!portfolio || !market) return;
    const value = computePortfolioValue(portfolio, market);
    const score = computeLevelScore(value, startValueRef.current, composure.score, level.duration);
    const { minComposure, minPortfolioValue, noComposureRequired } = level.passCondition;
    const passed = value >= minPortfolioValue && (noComposureRequired || !minComposure || composure.score >= minComposure);

    onLevelComplete({
      levelId: level.id,
      passed,
      composure: composure.score,
      portfolioValue: value,
      tradeCount: tradeHistory.length,
      emotionalTradeCount: composure.emotionalStats.emotional,
      emotionalCost: composure.emotionalStats.cost,
      score,
    });
  }

  function handleTrade(asset: Asset, side: 'buy' | 'sell', amount: number, lev: number) {
    const { result, error } = trade(asset, side, amount, lev);
    if (error || !result) return;
    if (result.isEmotional) {
      setEmotionalFlash(n => n + 1);
      setToasts(prev => [...prev, {
        id: `toast-${Date.now()}`,
        title: '⚡ EMOTIONAL TRADE DETECTED',
        body: `HR: +${Math.round(deviation)} bpm | Slippage: ${(result.feePaid / amount * 100).toFixed(1)}% | Cost: -${(result.emotionalCost).toFixed(2)}`,
        sub: result.message ?? undefined,
        type: 'emotional',
      }]);
      addFeedEntry(`⚡ Emotional trade detected — ${side.toUpperCase()} ${asset.symbol} $${amount.toFixed(0)} — slippage ${(result.feePaid / amount * 100).toFixed(1)}%`, 'emotional');
    }
    composure.recordTrade(result);
  }

  function handleBuyOption(asset: Asset, type: 'call' | 'put', strike: number, qty: number) {
    purchaseOption(asset, type, strike, qty);
  }

  function canClosePanic(posId: string): boolean {
    if (deviationLevel !== 'critical') return true;
    const pos = portfolio?.leveragedPositions.find(p => p.id === posId);
    if (!pos) return true;
    return !pos.panicHoldUntil || Date.now() >= pos.panicHoldUntil;
  }

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  const chartAsset = selectedAsset && market ? market.assets.find(a => a.symbol === selectedAsset.symbol) ?? market.assets[0] : market?.assets[0] ?? null;

  const panelStyle: React.CSSProperties = {
    background: '#0a0a0a',
    border: '1px solid #1a1a1a',
    borderRadius: 4,
    overflow: 'hidden',
  };

  return (
    <GlowBorder deviationLevel={deviationLevel}>
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#000' }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', padding: '0 12px',
          height: 44, borderBottom: '1px solid #1a1a1a', gap: 16, flexShrink: 0,
        }}>
          <div>
            <span className="display-font" style={{ fontSize: 14, fontWeight: 800, color: '#e8e8e8', letterSpacing: 1 }}>COMPOSURE</span>
            <span style={{ fontSize: 9, color: '#444', marginLeft: 12 }}>
              Level {level.id} — {level.name}
            </span>
          </div>

          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16 }}>
            <ComposureMeter score={composure.score} label={composure.label} isTilted={composure.isTilted} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 10, color: '#444', fontFamily: 'var(--font-mono)' }}>
              {formatTime(remaining)}
            </div>
            <HeartRateDisplay bpm={bpm} deviationLevel={deviationLevel} isCalibrating={isCalibrating} />
            <CameraFeed streamRef={streamRef} isCalibrating={isCalibrating} />
          </div>
        </div>

        {/* Main content */}
        <div style={{
          flex: 1, display: 'grid', gridTemplateColumns: '280px 1fr 240px',
          gap: 4, padding: 4, minHeight: 0,
        }}>
          {/* Left: portfolio */}
          <div style={panelStyle}>
            {portfolio && market && (
              <PortfolioPanel
                portfolio={portfolio}
                market={market}
                selectedAsset={chartAsset}
                onSelectAsset={setSelectedAsset}
                onClosePosition={closePosition}
                canClosePanic={canClosePanic}
              />
            )}
          </div>

          {/* Center: chart */}
          <div style={{ ...panelStyle, display: 'flex', flexDirection: 'column' }}>
            <PriceChart
              asset={chartAsset}
              hrHistory={hrHistory}
              isFrozen={market?.isFeedFrozen ?? false}
            />
            {/* Trade history */}
            <div style={{ flex: 1, overflow: 'auto', padding: '4px 8px', borderTop: '1px solid #111' }}>
              <div style={{ fontSize: 7, color: '#333', letterSpacing: 1, marginBottom: 4 }}>RECENT TRADES</div>
              {tradeHistory.slice(0, 8).map(t => (
                <div key={t.id} style={{ fontSize: 8, color: '#444', padding: '2px 0', display: 'flex', gap: 8 }}>
                  {t.isEmotional && <span style={{ color: '#f5a623' }}>⚡</span>}
                  <span style={{ color: t.side === 'buy' ? '#00ff88' : '#ff3b5c' }}>
                    {t.side.toUpperCase()}
                  </span>
                  <span>{t.asset}</span>
                  <span style={{ color: '#333' }}>${t.amount.toFixed(0)}</span>
                  <span style={{ color: '#222' }}>fill: ${t.fillPrice.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: order panel */}
          <div style={panelStyle}>
            {market && portfolio && (
              <OrderPanel
                assets={market.assets}
                selectedAsset={chartAsset}
                onSelectAsset={setSelectedAsset}
                market={market}
                level={level}
                deviationLevel={deviationLevel}
                portfolioCash={portfolio.cash}
                onTrade={handleTrade}
                onBuyOption={handleBuyOption}
              />
            )}
          </div>
        </div>

        {/* Bottom feed */}
        <EventFeed entries={feed} />
      </div>

      <EventBanner banners={banners} onDismiss={dismissBanner} />
      <EmotionalFlash trigger={emotionalFlash} />
      <Toast toasts={toasts} onDismiss={id => setToasts(prev => prev.filter(t => t.id !== id))} />
    </GlowBorder>
  );
}
