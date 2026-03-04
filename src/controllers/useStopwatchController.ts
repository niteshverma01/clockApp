import { useEffect, useMemo, useState } from 'react';

type Lap = {
  id: string;
  ms: number;
};

const formatStopwatch = (ms: number) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = `${Math.floor(totalSeconds / 60)}`.padStart(2, '0');
  const seconds = `${totalSeconds % 60}`.padStart(2, '0');
  const centis = `${Math.floor((ms % 1000) / 10)}`.padStart(2, '0');
  return { main: `${minutes}:${seconds}`, milli: `.${centis}` };
};

export const useStopwatchController = () => {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => setElapsedMs((prev) => prev + 10), 10);
    return () => clearInterval(id);
  }, [isRunning]);

  const addLap = () => {
    if (elapsedMs === 0) return;
    setLaps((prev) => [{ id: `${Date.now()}`, ms: elapsedMs }, ...prev]);
  };

  const reset = () => {
    setIsRunning(false);
    setElapsedMs(0);
    setLaps([]);
  };

  const parsed = formatStopwatch(elapsedMs);

  const lapRows = useMemo(() => {
    if (!laps.length) return [];
    const min = Math.min(...laps.map((l) => l.ms));
    const max = Math.max(...laps.map((l) => l.ms));

    return laps.map((lap, idx) => {
      const tone = laps.length > 1 ? (lap.ms === min ? 'best' : lap.ms === max ? 'worst' : 'normal') : 'normal';
      return {
        id: lap.id,
        label: `L${laps.length - idx}`,
        time: formatStopwatch(lap.ms).main,
        tone,
      };
    });
  }, [laps]);

  return {
    display: parsed.main,
    milliseconds: parsed.milli,
    laps: lapRows,
    isRunning,
    toggleRunning: () => setIsRunning((prev) => !prev),
    addLap,
    reset,
  };
};
