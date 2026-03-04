import { useEffect, useMemo, useState } from 'react';
import { worldClocksSeed } from '../models/mock-data';

export const useClockController = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const liveTime = useMemo(() => `${`${now.getHours()}`.padStart(2, '0')}:${`${now.getMinutes()}`.padStart(2, '0')}`, [now]);
  const liveSeconds = useMemo(() => `:${`${now.getSeconds()}`.padStart(2, '0')}`, [now]);
  const liveDate = useMemo(() => now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' }), [now]);

  return { liveTime, liveSeconds, liveDate, worldClocks: worldClocksSeed };
};
