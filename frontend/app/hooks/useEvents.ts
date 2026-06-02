'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import type { ActiveBanner, FeedEntry, GameEvent } from '../types/game';
import type { LevelConfig } from '../data/levels';
import {
  buildEventQueue,
  checkEvents,
  createBanner,
  createFeedEntry,
  formatTime,
  type ScheduledEvent,
} from '../engine/eventScheduler';

export function useEvents(
  level: LevelConfig | null,
  elapsed: number,
  active: boolean,
  onEventFired: (event: GameEvent, params: Record<string, unknown>) => void,
) {
  const [banners, setBanners] = useState<ActiveBanner[]>([]);
  const [feed, setFeed] = useState<FeedEntry[]>([]);
  const queueRef = useRef<ScheduledEvent[]>([]);
  const onEventRef = useRef(onEventFired);
  onEventRef.current = onEventFired;

  // Reset when level changes
  useEffect(() => {
    if (!level) {
      setBanners([]);
      setFeed([]);
      queueRef.current = [];
      return;
    }
    queueRef.current = buildEventQueue(level.eventSchedule);
    setBanners([]);
    setFeed([]);
  }, [level]);

  // Check schedule every tick
  useEffect(() => {
    if (!active || !level) return;

    const { queue, toFire } = checkEvents(queueRef.current, elapsed);
    queueRef.current = queue;

    for (const schedule of toFire) {
      const events: GameEvent[] = schedule.events ?? [schedule.event];

      for (const event of events) {
        const bannerId = `banner-${event}-${Date.now()}`;
        const banner = createBanner(event, bannerId);

        if (banner) {
          setBanners(prev => [...prev, banner]);
        }

        const params: Record<string, unknown> = {
          asset: schedule.asset,
          magnitude: schedule.magnitude,
          duration: schedule.duration,
          pegValue: schedule.pegValue,
          assets: schedule.assets,
          size: schedule.size,
          cost: schedule.cost,
        };

        onEventRef.current(event, params);

        addToFeed(`${schedule.event} fired`, 'system');
      }
    }

    // Auto-dismiss timed banners
    const now = Date.now();
    setBanners(prev => prev.filter(b => {
      if (b.dismissed) return false;
      if (b.dismissAt && now > b.dismissAt) {
        if (b.isFake) {
          addToFeed(`[SIMULATED] ${b.event} alert was fabricated — no actual event occurred`, 'fake_reveal');
        }
        return false;
      }
      return true;
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, active, level]);

  const addToFeed = useCallback((text: string, type: FeedEntry['type']) => {
    const entry = createFeedEntry(`${formatTime(Date.now())}  ${text}`, type);
    setFeed(prev => [entry, ...prev].slice(0, 200));
  }, []);

  const dismissBanner = useCallback((id: string) => {
    setBanners(prev => prev.map(b => {
      if (b.id !== id) return b;
      if (b.isFake) {
        addToFeed(`[SIMULATED] ${b.event} alert was fabricated`, 'fake_reveal');
      }
      return { ...b, dismissed: true };
    }).filter(b => !b.dismissed));
  }, [addToFeed]);

  const addFeedEntry = useCallback((text: string, type: FeedEntry['type']) => {
    addToFeed(text, type);
  }, [addToFeed]);

  return { banners, feed, dismissBanner, addFeedEntry };
}
