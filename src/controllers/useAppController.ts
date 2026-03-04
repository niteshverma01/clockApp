import { useState } from 'react';
import { AppScreen } from '../models/app.model';

export const useAppController = () => {
  const [activeScreen, setActiveScreen] = useState<AppScreen>('alarm');
  return { activeScreen, setActiveScreen };
};
