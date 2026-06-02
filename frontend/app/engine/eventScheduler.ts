import type { GameEvent, ActiveBanner, FeedEntry } from '../types/game';
import type { EventSchedule } from '../data/levels';
import { EVENT_BANNERS } from '../data/events';

export interface ScheduledEvent {
  schedule: EventSchedule;
  fired: boolean;
}

export function buildEventQueue(schedules: EventSchedule[]): ScheduledEvent[] {
  return schedules.map(s => ({ schedule: s, fired: false }));
}

export function checkEvents(
  queue: ScheduledEvent[],
  elapsedSeconds: number,
): { queue: ScheduledEvent[]; toFire: EventSchedule[] } {
  const toFire: EventSchedule[] = [];
  const updated = queue.map(item => {
    if (!item.fired && elapsedSeconds >= item.schedule.time) {
      toFire.push(item.schedule);
      return { ...item, fired: true };
    }
    return item;
  });
  return { queue: updated, toFire };
}

export function createBanner(event: GameEvent, id: string): ActiveBanner | null {
  const def = EVENT_BANNERS[event];
  if (!def) return null;
  return {
    id,
    event,
    title: def.title,
    body: def.body,
    urgency: def.urgency,
    isFake: def.isFake,
    dismissAt: def.duration > 0 ? Date.now() + def.duration : null,
    dismissed: false,
  };
}

export function createFeedEntry(text: string, type: FeedEntry['type']): FeedEntry {
  return {
    id: `feed-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    timestamp: Date.now(),
    text,
    type,
  };
}

export function formatTime(timestamp: number): string {
  const d = new Date(timestamp);
  return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}:${d.getSeconds().toString().padStart(2,'0')}`;
}
