import { useEffect, useState } from 'react';
import { fetchWeatherByCity } from '../api/weather';
import { useWeatherContext } from '../context/WeatherContext';
import type { WeatherData } from '../types/weather';

export function useWeather() {
  const { city } = useWeatherContext();
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      setLoading(true);
      setError(null);

      try {
        const result = await fetchWeatherByCity(city);
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadWeather();

    return () => {
      cancelled = true;
    };
  }, [city]);

  return { data, loading, error };
}
