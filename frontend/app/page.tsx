'use client';
import { useState, useCallback } from 'react';
import type { GamePhase, LevelResult, SessionData, TradeRecord } from './types/game';
import { LEVELS } from './data/levels';
import { useHeartRate } from './hooks/useHeartRate';
import { detectPersonality } from './data/personalities';
import MainMenu from './components/screens/MainMenu';
import Calibration from './components/screens/Calibration';
import GameScreen from './components/screens/GameScreen';
import LevelTransition from './components/screens/LevelTransition';
import SessionReport from './components/screens/SessionReport';

export default function Home() {
  const [phase, setPhase] = useState<GamePhase>('menu');
  const [currentLevelId, setCurrentLevelId] = useState(1);
  const [levelResults, setLevelResults] = useState<LevelResult[]>([]);
  const [lastResult, setLastResult] = useState<LevelResult | null>(null);
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [allTrades, setAllTrades] = useState<TradeRecord[]>([]);

  const hrActive = phase !== 'menu';
  const hr = useHeartRate(hrActive);

  const handleStartGame = useCallback(() => {
    setPhase('calibration');
    setCurrentLevelId(1);
    setLevelResults([]);
    setAllTrades([]);
  }, []);

  const handleCalibrationReady = useCallback(() => {
    setPhase('playing');
  }, []);

  const handleLevelComplete = useCallback((result: LevelResult) => {
    setLastResult(result);
    setLevelResults(prev => {
      const updated = [...prev, result];
      const isGameOver = !result.passed || currentLevelId >= LEVELS.length;

      if (isGameOver) {
        const completed = updated.filter(r => r.passed).length;
        const totalTrades = updated.reduce((s, r) => s + r.tradeCount, 0);
        const emotTrades = updated.reduce((s, r) => s + r.emotionalTradeCount, 0);
        const emotCost = updated.reduce((s, r) => s + r.emotionalCost, 0);
        const avgComp = updated.length > 0
          ? Math.round(updated.reduce((s, r) => s + r.composure, 0) / updated.length)
          : 0;
        const totalScore = updated.reduce((s, r) => s + r.score, 0);
        const personality = detectPersonality(allTrades, avgComp);

        setSessionData({
          levelsCompleted: completed,
          finalPortfolioValue: result.portfolioValue,
          peakValue: Math.max(...updated.map(r => r.portfolioValue), 10000),
          troughValue: Math.min(...updated.map(r => r.portfolioValue), result.portfolioValue),
          avgComposure: avgComp,
          peakHrSpike: 0,
          totalTrades,
          emotionalTrades: emotTrades,
          emotionalCost: emotCost,
          fooledByFakeEvents: 0,
          avgSlippage: totalTrades > 0 ? (emotCost / Math.max(totalTrades, 1)) * 0.1 : 0,
          personality,
          score: totalScore,
          levelResults: updated,
        });
        setPhase('session_report');
      } else {
        setPhase('level_transition');
      }
      return updated;
    });
  }, [currentLevelId, allTrades]);

  const handleContinue = useCallback(() => {
    if (currentLevelId < LEVELS.length) {
      setCurrentLevelId(id => id + 1);
      setPhase('playing');
    } else {
      setPhase('session_report');
    }
  }, [currentLevelId]);

  const handleRetry = useCallback(() => {
    setLastResult(null);
    setPhase('playing');
  }, []);

  const handleMenu = useCallback(() => {
    setPhase('menu');
    setLastResult(null);
    setSessionData(null);
  }, []);

  const currentLevel = LEVELS.find(l => l.id === currentLevelId)!;
  const nextLevel = LEVELS.find(l => l.id === currentLevelId + 1) ?? null;

  return (
    <main style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#000' }}>
      {phase === 'menu' && (
        <MainMenu onStart={handleStartGame} />
      )}

      {phase === 'calibration' && (
        <Calibration
          bpm={hr.bpm}
          readingCount={hr.readingCount}
          totalReadings={hr.totalReadings}
          baseline={hr.baseline}
          streamRef={hr.streamRef}
          onReady={handleCalibrationReady}
          isReady={hr.isReady}
          error={hr.error}
        />
      )}

      {phase === 'playing' && (
        <GameScreen
          levelId={currentLevelId}
          bpm={hr.bpm}
          deviationLevel={hr.deviationLevel}
          baseline={hr.baseline}
          deviation={hr.deviation}
          streamRef={hr.streamRef}
          isCalibrating={hr.isCalibrating}
          onLevelComplete={handleLevelComplete}
        />
      )}

      {phase === 'level_transition' && lastResult && currentLevel && (
        <LevelTransition
          result={lastResult}
          level={currentLevel}
          nextLevel={nextLevel}
          onContinue={handleContinue}
          onRetry={handleRetry}
          onMenu={handleMenu}
        />
      )}

      {phase === 'session_report' && sessionData && (
        <SessionReport
          data={sessionData}
          onPlayAgain={handleMenu}
        />
      )}
    </main>
  );
}
