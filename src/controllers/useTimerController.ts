import { useEffect, useMemo, useState } from 'react';
import { miniTimersSeed } from '../models/mock-data';

const basePresets = [
  { id: 'chai', label: 'Chai 3m', seconds: 180 },
  { id: 'focus', label: 'Focus 25m', seconds: 1500 },
  { id: 'egg', label: 'Egg 8m', seconds: 480 },
  { id: 'nap', label: 'Nap 20m', seconds: 1200 },
];

const formatSeconds = (seconds: number) => {
  const m = `${Math.floor(seconds / 60)}`.padStart(2, '0');
  const s = `${seconds % 60}`.padStart(2, '0');
  return `${m}:${s}`;
};

export const useTimerController = () => {
  const [customMinutes, setCustomMinutes] = useState(15);
  const presets = useMemo(
    () => [...basePresets, { id: 'custom', label: `Custom ${customMinutes}m`, seconds: customMinutes * 60 }],
    [customMinutes]
  );

  const [activePresetId, setActivePresetId] = useState('focus');
  const activePreset = useMemo(() => presets.find((p) => p.id === activePresetId) ?? presets[1], [activePresetId, presets]);

  const [totalSeconds, setTotalSeconds] = useState(activePreset.seconds);
  const [remainingSeconds, setRemainingSeconds] = useState(activePreset.seconds);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setTotalSeconds(activePreset.seconds);
    setRemainingSeconds(activePreset.seconds);
    setIsRunning(false);
  }, [activePreset]);

  useEffect(() => {
    if (!isRunning) return;
    if (remainingSeconds <= 0) {
      setIsRunning(false);
      return;
    }

    const id = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [isRunning, remainingSeconds]);

  const reset = () => {
    setRemainingSeconds(totalSeconds);
    setIsRunning(false);
  };

  const addMinute = () => {
    setTotalSeconds((prev) => prev + 60);
    setRemainingSeconds((prev) => prev + 60);
  };

  const applyCustomMinutes = () => {
    const minutes = Math.max(1, Math.min(180, customMinutes));
    const seconds = minutes * 60;
    setActivePresetId('custom');
    setTotalSeconds(seconds);
    setRemainingSeconds(seconds);
    setIsRunning(false);
  };

  const progress = totalSeconds === 0 ? 0 : (totalSeconds - remainingSeconds) / totalSeconds;

  return {
    presets,
    activePreset,
    setActivePresetId,
    miniTimers: miniTimersSeed,
    isRunning,
    timerText: formatSeconds(remainingSeconds),
    progress,
    toggleRunning: () => setIsRunning((prev) => !prev),
    reset,
    addMinute,
    customMinutes,
    setCustomMinutes,
    applyCustomMinutes,
  };
};
