import { Alarm } from './alarm.model';
import { MiniTimer } from './timer.model';
import { WorldClock } from './world-clock.model';

export const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const alarmsSeed: Alarm[] = [];

export const worldClocksSeed: WorldClock[] = [
  { city: 'New York', country: 'United States', time: '11:11 PM', diff: '+11h 30min', dayPhase: 'DAY' },
  { city: 'London', country: 'United Kingdom', time: '4:11 AM', diff: '+5h 30min', dayPhase: 'NIGHT' },
  { city: 'Tokyo', country: 'Japan', time: '1:41 PM', diff: '+4h', dayPhase: 'DAY' },
  { city: 'Dubai', country: 'UAE', time: '8:11 AM', diff: '+1h 30min', dayPhase: 'DAY' },
];

export const miniTimersSeed: MiniTimer[] = [
  { id: '1', name: 'Pasta', time: '4:20', progress: 0.6 },
  { id: '2', name: 'Vegetables', time: '7:45', progress: 0.3 },
];

export const lapRows = [
  { id: '4', label: 'L4', time: '02:58', tone: 'best' as const },
  { id: '3', label: 'L3', time: '03:12', tone: 'normal' as const },
  { id: '2', label: 'L2', time: '03:45', tone: 'worst' as const },
  { id: '1', label: 'L1', time: '03:20', tone: 'normal' as const },
];
