import type { DailyForecast } from '../types/weather';
import { formatTemp } from '../utils/formatTemp';
import { useWeatherContext } from '../context/WeatherContext';

interface ForecastItemProps {
  forecast: DailyForecast;
  isToday?: boolean;
}

export function ForecastItem({ forecast, isToday = false }: ForecastItemProps) {
  const { unit } = useWeatherContext();

  return (
    <article className="flex flex-col items-center rounded-2xl border border-white/25 bg-white/15 p-4 text-white backdrop-blur-sm transition hover:bg-white/25">
      <p className="text-sm font-medium text-white/80">
        {isToday ? '오늘' : forecast.dayOfWeek}
      </p>
      <span className="my-2 text-3xl" aria-hidden="true">
        {forecast.icon}
      </span>
      <p className="text-center text-sm text-white/90">{forecast.condition}</p>
      <div className="mt-3 flex gap-2 text-sm font-semibold">
        <span>{formatTemp(forecast.tempMax, unit)}</span>
        <span className="text-white/60">/</span>
        <span className="text-white/80">{formatTemp(forecast.tempMin, unit)}</span>
      </div>
    </article>
  );
}
