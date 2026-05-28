import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { TempUnit } from '../types/weather';

interface WeatherContextValue {
  city: string;
  setCity: (city: string) => void;
  unit: TempUnit;
  toggleUnit: () => void;
}

const WeatherContext = createContext<WeatherContextValue | null>(null);

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [city, setCity] = useState('Seoul');
  const [unit, setUnit] = useState<TempUnit>('C');

  const value = useMemo(
    () => ({
      city,
      setCity,
      unit,
      toggleUnit: () => setUnit((prev) => (prev === 'C' ? 'F' : 'C')),
    }),
    [city, unit],
  );

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export function useWeatherContext() {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeatherContext must be used within WeatherProvider');
  }
  return context;
}
