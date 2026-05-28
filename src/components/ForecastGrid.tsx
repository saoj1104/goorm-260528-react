import type { DailyForecast } from '../types/weather';
import { ForecastItem } from './ForecastItem';

interface ForecastGridProps {
  forecast: DailyForecast[];
}

export function ForecastGrid({ forecast }: ForecastGridProps) {
  return (
    <section className="w-full max-w-4xl">
      <h2 className="mb-4 text-xl font-semibold text-white">5일 예보</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {forecast.map((item, index) => (
          <ForecastItem key={item.date} forecast={item} isToday={index === 0} />
        ))}
      </div>
    </section>
  );
}

export function ForecastGridSkeleton() {
  return (
    <section className="w-full max-w-4xl animate-pulse">
      <div className="mb-4 h-6 w-24 rounded bg-white/20" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-36 rounded-2xl bg-white/15" />
        ))}
      </div>
    </section>
  );
}
